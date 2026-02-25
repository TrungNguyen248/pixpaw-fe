import api from "@/utils/axios";

interface AddToCartPayload {
  product_variant_id: string;
  quantity: number;
  custom_design_data?: any;
  custom_preview_image?: string;
}

export const cartService = {
  // 1. Lấy giỏ hàng
  getCart: async () => {
    return api.get("/cart");
  },

  // 2. Thêm mới
  addToCart: async (data: AddToCartPayload) => {
    return api.post("/cart/add", data);
  },

  // 3. Cập nhật số lượng
  updateQuantity: async (data: { cart_item_id: string; quantity: number }) => {
    return api.put(`/cart/items/${data.cart_item_id}`, {
      quantity: data.quantity,
    });
  },

  // 4. Xóa
  removeItem: async (cart_item_id: string) => {
    return api.delete(`/cart/items/${cart_item_id}`);
  },
};
