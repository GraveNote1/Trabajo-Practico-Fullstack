import express from "express"
import cors from "cors"
import { existsSync } from "node:fs"
import { connectMongoDb } from "../config/connectMongoDb.js"
import authRoutes from "../routes/authRoutes.js"
import movieRoutes from "../routes/movieRoutes.js"
import reviewRoutes from "../routes/reviewRoutes.js"

if (existsSync(".env")) process.loadEnvFile()
const PORT = process.env.PORT
const URI_DB = process.env.URI_DB

const app = express()
app.use(express.json())
app.use(cors())


app.get("/", (req, res) => {
    try {
        res.json({
            status: {
                ok: true,
                description: "All systems operational"
            }
        })
    } catch (error) {
        res.status(500).json({ error: "Internal servers are down" })
    }
})
app.use("/api/auth", authRoutes)
app.use("/api/movies", movieRoutes)
app.use("/api/reviews", reviewRoutes)

app.use("", (req, res) => {
    res.status(404).json({ message: "No se encuentra el recurso" })
})

app.listen(PORT, async () => {
    await connectMongoDb(URI_DB)
    console.log(`Servidor en escucha por el puerto http://localhost:${PORT}`)
})