import apiClient from "./axios";

export const commentApi = {
  getVideoComments: (videoId, params) =>
    apiClient.get(`/comments/${videoId}`, { params }),
  addComment: (videoId, content) =>
    apiClient.post(`/comments/${videoId}`, { content }),
  updateComment: (commentId, content) =>
    apiClient.patch(`/comments/c/${commentId}`, { content }),
  deleteComment: (commentId) => apiClient.delete(`/comments/c/${commentId}`),
};
