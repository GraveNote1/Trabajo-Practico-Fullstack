import { Schema, model } from "mongoose"

const movieSchema = new Schema(
    {
        title: { type: String, required: true, trim: true },
        year: { type: Number, required: true },
        director: { type: String, trim: true },
        genre: { type: [String], default: [] },
        description: { type: String, trim: true, maxlength: 1000 },
        poster: { type: String }
    },
    { timestamps: true }
)

export const movieModels = model("Movie", movieSchema)