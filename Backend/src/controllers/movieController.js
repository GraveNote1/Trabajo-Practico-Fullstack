import { Movie } from "../models/Movie.js"


export const getMovies = async (req, res) => {
    try {
        const movies = await Movie.find()
        return res.status(200).json(movies)
    } catch (error) {
        return res.status(500).json({ error: "No se pudieron obtener las películas" })
    }
}

export const getMovieById = async (req, res) => {
    const { id } = req.params
    try {
        const movie = await Movie.findById(id)
        if (!movie) {
            return res.status(404).json({ error: "Película no encontrada" })
        }
        return res.status(200).json(movie)
    } catch (error) {
        return res.status(500).json({ error: "No se pudo obtener la película" })
    }
}

export const createMovie = async (req, res) => {
    try {
        const { title, director, year, genre } = req.body

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({ error: "El título es obligatorio" })
        }

        if (typeof director !== "string" || !director.trim()) {
            return res.status(400).json({ error: "El director es obligatorio" })
        }

        if (year === undefined || year === null || year === "") {
            return res.status(400).json({ error: "El año es obligatorio" })
        }

        const numericYear = Number(year)

        if (!Number.isInteger(numericYear)) {
            return res.status(400).json({ error: "El año debe ser un número entero" })
        }

        if (numericYear < 1888 || numericYear > new Date().getFullYear()) {
            return res.status(400).json({
                error: "El año debe estar entre 1888 y el año actual"
            })
        }

        if (typeof genre !== "string" || genre.trim().length < 3) {
            return res.status(400).json({
                error: "El género debe tener al menos 3 caracteres"
            })
        }

        const cleanTitle = title.trim()
        const cleanDirector = director.trim()
        const cleanGenre = genre.trim()

        const existingMovie = await Movie.findOne({
            title: cleanTitle,
            director: cleanDirector
        }).collation({ locale: "en", strength: 2 })

        if (existingMovie) {
            return res.status(409).json({ error: "La película ya existe" })
        }

        const movie = await Movie.create({
            title: cleanTitle,
            director: cleanDirector,
            year: numericYear,
            genre: cleanGenre
        })

        return res.status(201).json(movie)
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ error: error.message })
        }

        return res.status(500).json({
            error: "No se pudo crear la película"
        })
    }
}

export const updateMovie = async (req, res) => {
    const { id } = req.params
    const { title, director, year, genre } = req.body
    try {
        const movie = await Movie.findByIdAndUpdate(id, { title, director, year, genre }, { new: true })
        if (!movie) {
            return res.status(404).json({ error: "Película no encontrada" })
        
        }} catch (error) {
        return res.status(500).json({ error: "No se pudo actualizar la película" })
    }}

export const deleteMovie = async (req, res) => {
    const { id } = req.params
    try {
        const movie = await Movie.findByIdAndDelete(id)
        if (!movie) {
            return res.status(404).json({ error: "Película no encontrada" })
        }
        return res.status(200).json({ message: "Película eliminada" })
    } catch (error) {
        return res.status(500).json({ error: "No se pudo eliminar la película" })
    }
}