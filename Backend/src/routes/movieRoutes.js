import { Router } from "express"
import { getMovies, getMovieById, createMovie, updateMovie, deleteMovie } from "../controllers/movieController.js"
import { authMiddleware } from "../middleware/authMiddleware.js"

const movieRoutes = Router()

movieRoutes.get("/", getMovies)
movieRoutes.get("/:id", getMovieById)
movieRoutes.post("/", createMovie)
movieRoutes.put("/:id", authMiddleware, updateMovie)
movieRoutes.delete("/:id", authMiddleware, deleteMovie)

export default movieRoutes
