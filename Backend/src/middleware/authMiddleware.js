import jwt from "jsonwebtoken"
import { userModels } from "../models/userModels.js"

export const authMiddleware = (req, res, next) => {
    const header = req.headers.authorization

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Token requerido" })
    }

    try {
        const token = header.split(" ")[1]
        req.user = jwt.verify(token, process.env.JWT_SECRET)
        next()
    } catch (error) {
        res.status(401).json({ error: "Token inválido o expirado" })
    }
}

export const adminMiddleware = async (req, res, next) => {
    try {
        const user = await userModels.findById(req.user?.id).select("role")
        if (!user || user.role !== "admin") {
        return res.status(403).json({ error: "Se requieren permisos de administrador" })
        }
        next()
    } catch (error) {
        res.status(500).json({ error: "No se pudieron verificar los permisos" })
    }
}
