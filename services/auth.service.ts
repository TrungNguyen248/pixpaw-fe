import api from "@/utils/axios"; // Import instance axios đã cấu hình
import { AuthResponse, User } from "@/types/auth";
import Cookies from "js-cookie";

export const authService = {
  login: async (data: any) => {
    const res = await api.post<any, { data: AuthResponse }>(
      "/auth/login",
      data,
    );
    // Lưu token vào cookie để axios tự gắn vào header các request sau
    if (res.data?.token) {
      Cookies.set("accessToken", res.data.token, { expires: 7 }); // Lưu 7 ngày
    }
    return res.data;
  },

  register: async (data: any) => {
    return api.post("/auth/register", data);
  },

  getProfile: async () => {
    return api.get<any, { data: User }>("/auth/profile");
  },

  logout: () => {
    Cookies.remove("accessToken");
  },
};
