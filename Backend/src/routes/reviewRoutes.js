import { Router } from "express"
import { getReviewsByMovie, createReview, deleteReview, updateReview } from "../controllers/reviewController.js"
import { authMiddleware } from "../middleware/authMiddleware.js"

const reviewRoutes = Router()

reviewRoutes.get("/movie/:movieId", getReviewsByMovie)
reviewRoutes.post("/", authMiddleware, createReview)
reviewRoutes.put("/:id", authMiddleware, updateReview)
reviewRoutes.delete("/:id", authMiddleware, deleteReview)

export default reviewRoutes
