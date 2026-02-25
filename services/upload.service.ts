import axios from "axios";
import api from "@/utils/axios"; // Axios instance của bạn gọi về Backend mình
import { getOrCreateSessionId } from "@/utils/session";

export const uploadService = {
  uploadToCloudinary: async (file: File) => {
    // 1. Xin chữ ký từ Backend mình
    const signRes: any = await api.get("/upload/signature");
    const { signature, timestamp, api_key, cloud_name, folder, tags } = signRes;

    // 2. Upload thẳng lên Cloudinary
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", api_key);
    formData.append("timestamp", timestamp.toString());
    formData.append("signature", signature);
    formData.append("folder", folder);
    formData.append("tags", tags);

    // Endpoint Cloudinary
    const url = `https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`;

    const cldRes = await axios.post(url, formData);

    return {
      url: cldRes.data.secure_url, // URL HTTPS
      public_id: cldRes.data.public_id, // ID để sau này quản lý
    };
  },
  saveToBackend: async (url: string, public_id: string) => {
    const sessionId = getOrCreateSessionId();
    return api.post("/upload/save", {
      url,
      public_id,
      session_id: sessionId,
    });
  },

  // 2. Lấy danh sách ảnh đã upload
  getGallery: async () => {
    const sessionId = getOrCreateSessionId();
    // Gửi session_id lên để BE lọc (kể cả khi chưa login)
    return api.get(`/upload/gallery?session_id=${sessionId}`);
  },
};
