import { isValidObjectId } from "mongoose"
import { movieModels } from "../models/movieModels.js"
import { reviewModels } from "../models/reviewModels.js"

export const getReviewsByMovie = async (req, res) => {
    try {
        const { movieId } = req.params
        if (!isValidObjectId(movieId)) {
            return res.status(400).json({ error: "ID inválido" })
        }

        const reviews = await reviewModels
            .find({ movie: movieId })
            .populate("author", "username")
            .sort({ createdAt: -1 })

        res.json(reviews)
    } catch (error) {
        res.status(500).json({ error: "No se pudieron obtener las reviews" })
    }
}
export const updateReview = async (req, res) => {
    try {
        const { id } = req.params
        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "ID inválido" })
        }

        const review = await reviewModels.findById(id)
        if (!review) {
            return res.status(404).json({ error: "Review no encontrada" })
        }

        if (review.author.toString() !== req.user.id) {
            return res.status(403).json({ error: "No puedes editar la review de otro usuario" })
        }

        const { rating, comment } = req.body
        if (rating !== undefined) review.rating = rating
        if (comment !== undefined) review.comment = comment

        await review.save()
        res.json(review)
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message })
        }
        res.status(500).json({ error: "No se pudo actualizar la review" })
    }
}
export const createReview = async (req, res) => {
    try {
        const { movie, rating, comment } = req.body

        if (!isValidObjectId(movie)) {
            return res.status(400).json({ error: "ID de película inválido" })
        }

        const movieExists = await movieModels.exists({ _id: movie })
        if (!movieExists) {
            return res.status(404).json({ error: "Película no encontrada" })
        }

        const review = await reviewModels.create({
            movie,
            author: req.user.id,
            rating,
            comment
        })
        res.status(201).json(review)
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message })
        }
        res.status(500).json({ error: "No se pudo crear la review" })
    }
}

export const deleteReview = async (req, res) => {
    try {
        const { id } = req.params
        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "ID inválido" })
        }

        const review = await reviewModels.findById(id)
        if (!review) {
            return res.status(404).json({ error: "Review no encontrada" })
        }

        if (review.author.toString() !== req.user.id) {
            return res.status(403).json({ error: "No puedes borrar la review de otro usuario" })
        }

        await review.deleteOne()
        res.json({ message: "Review eliminada" })
    } catch (error) {
        res.status(500).json({ error: "No se pudo eliminar la review" })
    }
}