import { createSlice } from "@reduxjs/toolkit";
import { Product } from "@/types/product";
import { fetchProducts } from "@/store/thunk/productThunk";

interface ProductState {
  items: Product[];
  loading: boolean;
  error: string | null;
  paging: {
    page: number;
    limit: number;
    total: number;
    total_page: number;
  };
}

const initialState: ProductState = {
  items: [],
  paging: {
    page: 1,
    limit: 12,
    total: 0,
    total_page: 0,
  },
  loading: false,
  error: null,
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    // Thêm action này để reset khi unmount hoặc đổi category đột ngột
    resetProductState: (state) => {
      state.items = [];
      state.paging = initialState.paging;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        const requestPage = action.meta.arg.page || 1;

        if (requestPage === 1) {
          // Nếu là trang 1: Thay thế hoàn toàn (Filter hoặc Load lần đầu)
          state.items = action.payload.items || [];
        } else {
          // Nếu trang > 1: Nối thêm vào danh sách cũ
          state.items = [...state.items, ...action.payload.items];
        }

        state.paging = action.payload.paging;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetProductState } = productSlice.actions;
export default productSlice.reducer;
