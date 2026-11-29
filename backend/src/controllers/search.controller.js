import { Video } from "../models/video.model.js";
import { User } from "../models/user.model.js";
import { SearchHistory } from "../models/searchHistory.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getSearchSuggestions = asyncHandler(async (req, res) => {
    const { q = "" } = req.query;

    if (!q.trim()) {
        return res.status(200).json(new ApiResponse(200, [], "Empty query"));
    }

    const regex = new RegExp(q.trim(), "i");

    // Fetch video title suggestions
    const videoMatches = await Video.find({
        isPublished: true,
        title: { $regex: regex },
    })
        .select("title isShort")
        .limit(5);

    // Fetch creator suggestions
    const creatorMatches = await User.find({
        $or: [{ username: { $regex: regex } }, { fullName: { $regex: regex } }],
    })
        .select("fullName username avatar")
        .limit(3);

    const suggestions = [
        ...videoMatches.map((v) => ({
            text: v.title,
            type: v.isShort ? "short" : "video",
        })),
        ...creatorMatches.map((c) => ({
            text: c.fullName,
            username: c.username,
            avatar: c.avatar,
            type: "creator",
        })),
    ];

    return res
        .status(200)
        .json(new ApiResponse(200, suggestions, "Suggestions fetched"));
});

export const getSearchHistory = asyncHandler(async (req, res) => {
    if (!req.user?._id) {
        return res.status(200).json(new ApiResponse(200, [], "Guest search history"));
    }

    const history = await SearchHistory.find({ user: req.user._id })
        .sort({ updatedAt: -1 })
        .limit(10)
        .select("query _id updatedAt");

    return res
        .status(200)
        .json(new ApiResponse(200, history, "Search history fetched"));
});

export const saveSearchQuery = asyncHandler(async (req, res) => {
    const { query } = req.body;

    if (!query?.trim() || !req.user?._id) {
        return res.status(200).json(new ApiResponse(200, {}, "Ignored"));
    }

    await SearchHistory.findOneAndUpdate(
        { user: req.user._id, query: query.trim() },
        { query: query.trim() },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json(new ApiResponse(200, {}, "Query saved"));
});

export const clearSearchHistory = asyncHandler(async (req, res) => {
    if (req.user?._id) {
        await SearchHistory.deleteMany({ user: req.user._id });
    }

    return res.status(200).json(new ApiResponse(200, {}, "Search history cleared"));
});
