import { Notification } from "../models/notification.model.js";

export const createNotification = async ({
    recipient,
    sender,
    type,
    video = null,
    message,
}) => {
    try {
        if (!recipient || !sender) return null;
        // Don't notify user of their own actions
        if (recipient.toString() === sender.toString()) return null;

        return await Notification.create({
            recipient,
            sender,
            type,
            video,
            message,
        });
    } catch (err) {
        console.error("Failed to create notification:", err.message);
        return null;
    }
};
