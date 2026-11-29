import mongoose, { Schema } from "mongoose";

const watchHistoryProgressSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        video: {
            type: Schema.Types.ObjectId,
            ref: "Video",
            required: true,
            index: true,
        },
        progress: {
            type: Number, // in seconds
            default: 0,
        },
        duration: {
            type: Number,
            default: 0,
        },
        completed: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

watchHistoryProgressSchema.index({ user: 1, video: 1 }, { unique: true });

export const WatchHistoryProgress = mongoose.model(
    "WatchHistoryProgress",
    watchHistoryProgressSchema
);
