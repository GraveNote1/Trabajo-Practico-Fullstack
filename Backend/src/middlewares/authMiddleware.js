import jwt from "jsonwebtoken"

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