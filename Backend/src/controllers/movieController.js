import { isValidObjectId } from "mongoose"
import { movieModels } from "../models/movieModels.js"
import { reviewModels } from "../models/reviewModels.js"


export const getMovies = async (req, res) => {
    try {
        const [movies, reviewsByMovie] = await Promise.all([
            movieModels.find().sort({ createdAt: -1 }).lean(),
            reviewModels.aggregate([
                {
                    $group: {
                        _id: "$movie",
                        averageRating: { $avg: "$rating" },
                        totalReviews: { $sum: 1 }
                    }
                }
            ])
        ])

        const statsByMovie = new Map(reviewsByMovie.map((stats) => [String(stats._id), stats]))
        res.json(movies.map((movie) => {
            const stats = statsByMovie.get(String(movie._id))
            return {
                ...movie,
                averageRating: stats ? Number(stats.averageRating.toFixed(1)) : null,
                totalReviews: stats?.totalReviews || 0
            }
        }))
    } catch (error) {
        res.status(500).json({ error: "No se pudieron obtener las películas" })
    }
}

export const getMovieById = async (req, res) => {
    try {
        const { id } = req.params
        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "ID inválido" })
        }

        const movie = await movieModels.findById(id)
        if (!movie) {
            return res.status(404).json({ error: "Película no encontrada" })
        }

        const [stats] = await reviewModels.aggregate([
            { $match: { movie: movie._id } },
            { $group: { _id: "$movie", average: { $avg: "$rating" }, total: { $sum: 1 } } }
        ])

        res.json({
            ...movie.toObject(),
            averageRating: stats ? Number(stats.average.toFixed(1)) : null,
            totalReviews: stats ? stats.total : 0
        })
    } catch (error) {
        res.status(500).json({ error: "No se pudo obtener la película" })
    }
}

export const createMovie = async (req, res) => {
    try {
        const { title, year, director, genre, poster } = req.body
        const movie = await movieModels.create({ title, year, director, genre, poster })
        res.status(201).json(movie)
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message })
        }
        res.status(500).json({ error: "No se pudo crear la película" })
    }
}

export const deleteMovie = async (req, res) => {
    try {
        const { id } = req.params
        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "ID inválido" })
        }

        const movie = await movieModels.findByIdAndDelete(id)
        if (!movie) {
            return res.status(404).json({ error: "Película no encontrada" })
        }

        await reviewModels.deleteMany({ movie: id })

        res.json({ message: "Película eliminada" })
    } catch (error) {
        res.status(500).json({ error: "No se pudo eliminar la película" })
    }
}

export const updateMovie = async (req, res) => {
    try {
        const { id } = req.params
        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "ID inválido" })
        }

        const { title, year, director, genre, poster } = req.body
        const movie = await movieModels.findByIdAndUpdate(
            id,
            { title, year, director, genre, poster },
            { new: true, runValidators: true }
        )
        if (!movie) {
            return res.status(404).json({ error: "Película no encontrada" })
        }
        res.json(movie)
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ error: error.message })
        }
        res.status(500).json({ error: "No se pudo actualizar la película" })
    }
}
