import api from "@/utils/axios";
import { ApiResponse, PagingResponse } from "@/types/api";
import { Product } from "@/types/product";

export const productService = {
  // Lấy danh sách sản phẩm (có filter)
  getAll: async (params?: any) => {
    return api.get<any, ApiResponse<PagingResponse<Product>>>("/products", {
      params,
    });
  },

  // Lấy chi tiết
  getDetail: async (slug: string) => {
    // Gọi đúng vào endpoint /products/:slug vừa tạo
    return api.get<any, ApiResponse<Product>>(`/products/${slug}`);
  },

  getCategories: async () => {
    return api.get<any, ApiResponse<any[]>>("/categories");
  },
};
