import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  withCredentials: true, // Send and receive JWT cookies automatically
  headers: {
    "Content-Type": "application/json",
  },
});

// Response interceptor to handle token refresh if expired
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const isAuthEndpoint =
      originalRequest?.url?.includes("/login") ||
      originalRequest?.url?.includes("/register") ||
      originalRequest?.url?.includes("/current-user") ||
      originalRequest?.url?.includes("/Refresh-Token");

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      try {
        await axios.post(
          "/api/v1/users/Refresh-Token",
          {},
          { withCredentials: true }
        );
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Token refresh failed, only redirect if not already on auth pages
        if (
          !window.location.pathname.startsWith("/login") &&
          !window.location.pathname.startsWith("/signup")
        ) {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }
    const serverError = error.response?.data;
    let message = error.message;

    if (typeof serverError === "object" && serverError !== null && serverError.message) {
      message = serverError.message;
    } else if (typeof serverError === "string") {
      const preMatch = serverError.match(/<pre>([\s\S]*?)<\/pre>/i);
      if (preMatch) {
        message = preMatch[1].replace(/<[^>]+>/g, "").split("\n")[0].replace(/^Error:\s*/, "").trim();
      } else {
        message = serverError.replace(/<[^>]+>/g, "").trim() || error.message;
      }
    }

    return Promise.reject(new Error(message));
  }
);

export default apiClient;
