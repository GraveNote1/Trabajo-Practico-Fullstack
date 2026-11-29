import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { userModels } from "../models/userModels.js"

const createToken = (user) =>
    jwt.sign({ id: user._id, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" })

const publicUser = (user) => ({ id: user._id, username: user.username, email: user.email, role: user.role })

export const register = async (req, res) => {
    try {
        const { username, email, password, role = "user", adminInviteCode } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({ error: "Faltan datos" })
        }
        if (password.length < 6) {
            return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" })
        }
        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({ error: "El rol debe ser 'user' o 'admin'" })
        }
        if (role === "admin" && (!process.env.ADMIN_INVITE_CODE || adminInviteCode !== process.env.ADMIN_INVITE_CODE)) {
            return res.status(403).json({ error: "Código de invitación admin inválido" })
        }

        const exists = await userModels.findOne({ $or: [{ email }, { username }] })
        if (exists) {
            return res.status(409).json({ error: "El usuario o el email ya existe" })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await userModels.create({ username, email, password: hashedPassword, role })

        res.status(201).json({
            token: createToken(user),
            user: publicUser(user)
        })
    } catch (error) {
    console.error(error)
    if (error.name === "ValidationError") {
        return res.status(400).json({ error: error.message })
    }
    res.status(500).json({ error: "No se pudo registrar el usuario" })
}
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ error: "Faltan datos" })
        }

        const user = await userModels.findOne({ email }).select("+password")
        const validPassword = user && (await bcrypt.compare(password, user.password))

        if (!validPassword) {
            return res.status(401).json({ error: "Email o contraseña incorrectos" })
        }

        res.json({
            token: createToken(user),
            user: publicUser(user)
        })
    } catch (error) {
    console.error(error)
    if (error.name === "ValidationError") {
        return res.status(400).json({ error: error.message })
    }
    res.status(500).json({ error: "No se pudo registrar el usuario" })
}
}

export const getMe = async (req, res) => {
    try {
        const user = await userModels.findById(req.user.id)
        if (!user) {
            return res.status(404).json({ error: "Usuario no encontrado" })
        }
        res.json(publicUser(user))
    } catch (error) {
        res.status(500).json({ error: "No se pudo obtener el usuario" })
    }
}

export const updateUserRole = async (req, res) => {
    const { role } = req.body
    if (!["user", "admin"].includes(role)) {
        return res.status(400).json({ error: "El rol debe ser 'user' o 'admin'" })
    }

    try {
        const user = await userModels.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true })
        if (!user) return res.status(404).json({ error: "Usuario no encontrado" })
        res.json(publicUser(user))
    } catch (error) {
        res.status(500).json({ error: "No se pudo actualizar el rol" })
    }
}
