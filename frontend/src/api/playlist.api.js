import apiClient from "./axios";

export const playlistApi = {
  createPlaylist: (data) => apiClient.post("/playlist", data),
  getPlaylistById: (playlistId) => apiClient.get(`/playlist/${playlistId}`),
  getUserPlaylists: (userId) => apiClient.get(`/playlist/user/${userId}`),
  addVideoToPlaylist: (videoId, playlistId) =>
    apiClient.patch(`/playlist/add/${videoId}/${playlistId}`),
  removeVideoFromPlaylist: (videoId, playlistId) =>
    apiClient.patch(`/playlist/remove/${videoId}/${playlistId}`),
  updatePlaylist: (playlistId, data) =>
    apiClient.patch(`/playlist/${playlistId}`, data),
  deletePlaylist: (playlistId) => apiClient.delete(`/playlist/${playlistId}`),
};
