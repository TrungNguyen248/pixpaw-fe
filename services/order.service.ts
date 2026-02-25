import api from "@/utils/axios";

// 1. Định nghĩa Interface khớp 100% với BE DTO
export interface OrderItemRequest {
  product_variant_id: string;
  quantity: number;
  custom_design_data?: any; // Optional
  custom_preview_image?: string; // Optional
}

export interface CreateOrderRequest {
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  note: string;
  payment_method: string;
  items: OrderItemRequest[];
  guest_email: string;
  voucher_code?: string;
}

export const orderService = {
  // 2. Cập nhật hàm gọi API
  createOrder: async (data: CreateOrderRequest) => {
    return api.post("/orders", data);
  },
};
