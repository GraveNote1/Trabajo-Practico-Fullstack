import { Schema, model } from "mongoose"

const userSchema = new Schema(
    {
        username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 20 },
        email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        password: { type: String, required: true, minlength: 6, select: false },
        role: { type: String, enum: ["user", "admin"], default: "user" }
    },
    { timestamps: true }
)

export const userModels = model("User", userSchema)