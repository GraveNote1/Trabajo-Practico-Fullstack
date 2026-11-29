import { Schema, model } from "mongoose"

const reviewSchema = new Schema(
    {
        movie: { type: Schema.Types.ObjectId, ref: "Movie", required: true },
        author: { type: Schema.Types.ObjectId, ref: "User", required: true },
        rating: { type: Number, required: true, min: 0.5, max: 5 },
        comment: { type: String, trim: true, maxlength: 1000 }
    },
    { timestamps: true }
)

export const reviewModels = model("Review", reviewSchema)