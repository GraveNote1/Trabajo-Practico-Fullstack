import { Router } from "express"
import { getMovies, getMovieById, createMovie, updateMovie, deleteMovie } from "../controllers/movieController.js"
import { authMiddleware, adminMiddleware } from "../middleware/authMiddleware.js"

const movieRoutes = Router()

movieRoutes.get("/", getMovies)
movieRoutes.get("/:id", getMovieById)
movieRoutes.post("/", authMiddleware, adminMiddleware, createMovie)
movieRoutes.put("/:id", authMiddleware, adminMiddleware, updateMovie)
movieRoutes.delete("/:id", authMiddleware, adminMiddleware, deleteMovie)

export default movieRoutes
