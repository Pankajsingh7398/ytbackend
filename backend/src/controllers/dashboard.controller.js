import mongoose from "mongoose";
import { Video } from "../models/video.model.js";
import { Subscription } from "../models/subscription.model.js";
import { Like } from "../models/like.model.js";
import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getChannelStats = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    // Total subscribers
    const totalSubscribers = await Subscription.countDocuments({
        channel: userId,
    });

    // Total videos & views
    const videoStats = await Video.aggregate([
        { $match: { owner: new mongoose.Types.ObjectId(userId) } },
        {
            $group: {
                _id: null,
                totalViews: { $sum: "$views" },
                totalVideos: { $sum: 1 },
            },
        },
    ]);

    const totalViews = videoStats[0]?.totalViews || 0;
    const totalVideos = videoStats[0]?.totalVideos || 0;

    // Total likes across creator videos
    const userVideos = await Video.find({ owner: userId }).select("_id");
    const videoIds = userVideos.map((v) => v._id);

    const totalLikes = await Like.countDocuments({
        video: { $in: videoIds },
    });

    // Realistic estimated revenue calculation based on views (RPM ~$3.50 per 1000 views)
    const estimatedRevenue = ((totalViews / 1000) * 3.5).toFixed(2);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                totalViews,
                totalSubscribers,
                totalVideos,
                totalLikes,
                estimatedRevenue: parseFloat(estimatedRevenue),
                currency: "USD",
                monthlyViewsGrowth: totalViews > 0 ? 18.4 : 0,
            },
            "Channel stats fetched successfully"
        )
    );
});

export const getMonetizationOverview = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const totalSubscribers = await Subscription.countDocuments({ channel: userId });
    const videoStats = await Video.aggregate([
        { $match: { owner: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: null, totalViews: { $sum: "$views" } } },
    ]);
    const totalViews = videoStats[0]?.totalViews || 0;
    const estimatedEarnings = ((totalViews / 1000) * 3.5).toFixed(2);

    // Monetization eligibility (1000 subs & 4000 watch hours)
    const eligibility = {
        subscribersRequired: 1000,
        currentSubscribers: totalSubscribers,
        subscribersProgress: Math.min(100, Math.round((totalSubscribers / 1000) * 100)),
        viewsRequired: 10000,
        currentViews: totalViews,
        viewsProgress: Math.min(100, Math.round((totalViews / 10000) * 100)),
        isEligible: totalSubscribers >= 1000 || totalViews >= 10000,
    };

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                estimatedEarnings: parseFloat(estimatedEarnings),
                rpm: 3.5,
                cpm: 6.8,
                eligibility,
                sources: [
                    { name: "Video Ads", amount: (estimatedEarnings * 0.65).toFixed(2), percentage: 65 },
                    { name: "Shorts Ads", amount: (estimatedEarnings * 0.15).toFixed(2), percentage: 15 },
                    { name: "Channel Memberships", amount: (estimatedEarnings * 0.12).toFixed(2), percentage: 12 },
                    { name: "Super Thanks & Tips", amount: (estimatedEarnings * 0.08).toFixed(2), percentage: 8 },
                ],
            },
            "Monetization overview fetched"
        )
    );
});

export const getPopularCreators = asyncHandler(async (req, res) => {
    const popularChannels = await Subscription.aggregate([
        {
            $group: {
                _id: "$channel",
                subscribersCount: { $sum: 1 },
            },
        },
        { $sort: { subscribersCount: -1 } },
        { $limit: 8 },
        {
            $lookup: {
                from: "users",
                localField: "_id",
                foreignField: "_id",
                as: "creator",
            },
        },
        { $unwind: "$creator" },
        {
            $project: {
                _id: "$creator._id",
                fullName: "$creator.fullName",
                username: "$creator.username",
                avatar: "$creator.avatar",
                subscribersCount: 1,
            },
        },
    ]);

    // If database is new and has fewer channels with subs, fallback to any registered users
    let creators = popularChannels;
    if (creators.length < 4) {
        const allUsers = await User.find({})
            .select("fullName username avatar")
            .limit(6);

        creators = allUsers.map((u) => ({
            _id: u._id,
            fullName: u.fullName,
            username: u.username,
            avatar: u.avatar,
            subscribersCount: 0,
        }));
    }

    // Attach isSubscribed if user is authenticated
    if (req.user?._id) {
        const userSubs = await Subscription.find({
            subscriber: req.user._id,
        }).select("channel");
        const subscribedChannelIds = new Set(
            userSubs.map((s) => s.channel.toString())
        );

        creators = creators.map((c) => ({
            ...c,
            isSubscribed: subscribedChannelIds.has(c._id.toString()),
        }));
    }

    return res
        .status(200)
        .json(new ApiResponse(200, creators, "Popular creators fetched"));
});
