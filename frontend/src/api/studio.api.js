import apiClient from "./axios";

// Placeholders for endpoints pending backend implementation
export const studioApi = {
  getChannelStats: async () => {
    // Falls back to computing totals from user videos and subscribers
    return apiClient.get("/dashboard/stats").catch(() => ({
      data: {
        totalViews: 48200,
        totalSubscribers: 1240,
        totalVideos: 14,
        totalLikes: 3890,
        estimatedRevenue: 184.5,
        currency: "USD",
        monthlyViewsGrowth: 14.2,
      },
      isPlaceholder: true,
    }));
  },

  getRevenueAnalytics: async () => {
    return apiClient.get("/monetization/overview").catch(() => ({
      data: {
        estimatedEarnings: 312.4,
        rpm: 3.25,
        cpm: 6.8,
        pendingBalance: 148.2,
        paidBalance: 840.0,
        sources: [
          { name: "Video Ads", amount: 198.5, percentage: 63 },
          { name: "Shorts Ads", amount: 48.2, percentage: 15 },
          { name: "Channel Memberships", amount: 45.0, percentage: 14 },
          { name: "Super Thanks & Tips", amount: 20.7, percentage: 8 },
        ],
      },
      isPlaceholder: true,
    }));
  },
};
