import apiClient from "./axios";

export const subscriptionApi = {
  toggleSubscription: (channelId) =>
    apiClient.post(`/subscriptions/c/${channelId}`),
  getChannelSubscribers: (channelId) =>
    apiClient.get(`/subscriptions/c/${channelId}`),
  getSubscribedChannels: (subscriberId) =>
    apiClient.get(`/subscriptions/u/${subscriberId}`),
};
