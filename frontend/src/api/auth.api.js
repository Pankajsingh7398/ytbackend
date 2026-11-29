import apiClient from "./axios";

export const authApi = {
  register: (formData) =>
    apiClient.post("/users/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  login: (credentials) => apiClient.post("/users/login", credentials),

  logout: () => apiClient.post("/users/logout"),

  getCurrentUser: () => apiClient.get("/users/current-user"),

  refreshAccessToken: () => apiClient.post("/users/Refresh-Token"),

  changePassword: (data) => apiClient.post("/users/change-password", data),

  updateAccount: (data) => apiClient.patch("/users/update-account", data),

  updateAvatar: (formData) =>
    apiClient.patch("/users/update-avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  updateCoverImage: (formData) =>
    apiClient.patch("/users/update-usercoverimage", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  getChannelProfile: (username) => apiClient.get(`/users/c/${username}`),

  getWatchHistory: () => apiClient.get("/users/history"),
};
