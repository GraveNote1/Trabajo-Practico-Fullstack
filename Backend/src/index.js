import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { connectMongoDb } from "../config/connectMongoDb.js"

dotenv.config()

const PORT = process.env.PORT || 3000
const URI_DB = process.env.URI_DB

const app = express()

app.use(cors())
app.use(express.json())

app.get("/", (req, res) => {
    res.send("Hello from the backend!")
})

app.get("/health", (req, res) => {
    res.json({
        status: {
            ok: true,
            description: "All Systems Operational"
        }
    })
})

await connectMongoDb(URI_DB)

app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`)
})