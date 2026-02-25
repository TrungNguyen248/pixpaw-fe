import axios from "axios";
import Cookies from "js-cookie";

// Tạo instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10s
});

// 1. Request Interceptor: Tự động gắn Token vào Header
api.interceptors.request.use(
  (config) => {
    // Lấy token từ Cookie (do Login lưu vào)
    const token = Cookies.get("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// 2. Response Interceptor: Xử lý data và lỗi
api.interceptors.response.use(
  (response) => {
    // Trả về data trực tiếp (Backend trả về { code, message, data } thì lấy data)
    return response.data;
  },
  (error) => {
    const originalRequest = error.config;
    // Xử lý lỗi 401 (Unauthorized) - Token hết hạn hoặc sai
    if (
      error.response?.status === 401 &&
      !originalRequest.url.includes("/auth/login")
    ) {
      Cookies.remove("accessToken");
      // Có thể dispatch action logout của Redux ở đây hoặc redirect
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error.response?.data || error);
  },
);

export default api;
