import apiClient from "./axios";

export const tweetApi = {
  createTweet: (content) => apiClient.post("/tweets", { content }),
  getUserTweets: (userId) => apiClient.get(`/tweets/user/${userId}`),
  updateTweet: (tweetId, content) =>
    apiClient.patch(`/tweets/${tweetId}`, { content }),
  deleteTweet: (tweetId) => apiClient.delete(`/tweets/${tweetId}`),
};
