import apiClient from "./axios";

export const videoApi = {
  getAllVideos: (params) => apiClient.get("/videos", { params }),

  getShortsFeed: (params) => apiClient.get("/videos/shorts/feed", { params }),

  getVideoById: (videoId) => apiClient.get(`/videos/${videoId}`),

  publishVideo: (formData) =>
    apiClient.post("/videos", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  updateVideo: (videoId, formData) =>
    apiClient.patch(`/videos/${videoId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  deleteVideo: (videoId) => apiClient.delete(`/videos/${videoId}`),

  togglePublish: (videoId) => apiClient.patch(`/videos/toggle/publish/${videoId}`),
};
