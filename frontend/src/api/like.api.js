import apiClient from "./axios";

export const likeApi = {
  toggleVideoLike: (videoId) => apiClient.post(`/likes/toggle/v/${videoId}`),
  toggleCommentLike: (commentId) => apiClient.post(`/likes/toggle/c/${commentId}`),
  toggleTweetLike: (tweetId) => apiClient.post(`/likes/toggle/t/${tweetId}`),
  getLikedVideos: () => apiClient.get("/likes/videos"),
};
