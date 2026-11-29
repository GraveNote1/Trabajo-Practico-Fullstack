import { Router } from "express"
import { register, login, getMe, updateUserRole } from "../controllers/authController.js"
import { authMiddleware, adminMiddleware } from "../middleware/authMiddleware.js"

const authRoutes = Router()

authRoutes.post("/register", register)
authRoutes.post("/login", login)
authRoutes.get("/me", authMiddleware, getMe)
authRoutes.patch("/users/:id/role", authMiddleware, adminMiddleware, updateUserRole)

export default authRoutes
