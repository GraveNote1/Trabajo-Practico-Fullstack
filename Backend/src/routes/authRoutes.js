import { Router } from "express"
import { register, login, getMe } from "../controllers/authController.js"
import { authMiddleware } from "../middleware/authMiddleware.js"

const authRoutes = Router()

authRoutes.post("/register", register)
authRoutes.post("/login", login)
authRoutes.get("/me", authMiddleware, getMe)

export default authRoutes