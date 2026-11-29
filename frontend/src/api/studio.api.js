import apiClient from "./axios";

export const studioApi = {
  getChannelStats: () => apiClient.get("/dashboard/stats"),
  getRevenueAnalytics: () => apiClient.get("/dashboard/monetization/overview"),
  getPopularCreators: () => apiClient.get("/dashboard/creators/popular"),
};
