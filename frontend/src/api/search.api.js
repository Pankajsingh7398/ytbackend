import apiClient from "./axios";

export const searchApi = {
  getSuggestions: (q) => apiClient.get("/search/suggestions", { params: { q } }),
  getHistory: () => apiClient.get("/search/history"),
  saveQuery: (query) => apiClient.post("/search/history", { query }),
  clearHistory: () => apiClient.delete("/search/history"),
};
