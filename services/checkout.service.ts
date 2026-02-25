import api from "@/utils/axios";

// Interface khớp với Request Body của Backend
interface InitSessionItem {
  variant_id: string;
  quantity: number;
}

export const checkoutService = {
  // 1. Khởi tạo phiên thanh toán (Tạo session_id)
  initSession: async (items: InitSessionItem[]) => {
    // Payload: { items: [{ variant_id: "...", quantity: 1 }] }
    return api.post("/checkout/init", { items });
  },

  // 2. Lấy thông tin phiên thanh toán (Dùng ở trang Checkout)
  getSession: async (sessionId: string) => {
    return api.get(`/checkout/session/${sessionId}`);
  },
};
