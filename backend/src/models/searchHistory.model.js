import mongoose, { Schema } from "mongoose";

const searchHistorySchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        query: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { timestamps: true }
);

searchHistorySchema.index({ user: 1, query: 1 });

export const SearchHistory = mongoose.model("SearchHistory", searchHistorySchema);
