import mongoose from "mongoose"

const connectMongoDb = async (uri) => {
    try {
        if (!uri) {
            throw new Error("URI_DB no está definida en el .env")
        }

        await mongoose.connect(uri)
        console.log("Conectado a MongoDB")
    } catch (error) {
        console.error("No se pudo conectar a MongoDB:", error.message)
        process.exit(1)
    }
}

export { connectMongoDb }