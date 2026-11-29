import mongoose, { isValidObjectId } from "mongoose";
import { Notification } from "../models/notification.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getNotifications = asyncHandler(async (req, res) => {
    const notifications = await Notification.find({ recipient: req.user._id })
        .populate("sender", "fullName username avatar")
        .populate("video", "title thumbnail")
        .sort({ createdAt: -1 })
        .limit(30);

    return res
        .status(200)
        .json(new ApiResponse(200, notifications, "Notifications fetched successfully"));
});

export const getUnreadCount = asyncHandler(async (req, res) => {
    const unreadCount = await Notification.countDocuments({
        recipient: req.user._id,
        isRead: false,
    });

    return res
        .status(200)
        .json(new ApiResponse(200, { unreadCount }, "Unread count fetched"));
});

export const markAsRead = asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    if (!isValidObjectId(notificationId)) {
        throw new ApiError(400, "Invalid notification ID");
    }

    const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, recipient: req.user._id },
        { isRead: true },
        { new: true }
    );

    if (!notification) {
        throw new ApiError(404, "Notification not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, notification, "Marked as read"));
});

export const markAllAsRead = asyncHandler(async (req, res) => {
    await Notification.updateMany(
        { recipient: req.user._id, isRead: false },
        { isRead: true }
    );

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "All notifications marked as read"));
});

export const deleteNotification = asyncHandler(async (req, res) => {
    const { notificationId } = req.params;

    if (!isValidObjectId(notificationId)) {
        throw new ApiError(400, "Invalid notification ID");
    }

    await Notification.findOneAndDelete({
        _id: notificationId,
        recipient: req.user._id,
    });

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Notification removed"));
});
