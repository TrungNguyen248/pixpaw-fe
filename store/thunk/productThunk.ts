import { productService } from "@/services/product.service";
import { createAsyncThunk } from "@reduxjs/toolkit";

export const fetchProducts = createAsyncThunk(
  "products/fetchAll",
  async (params: any, thunkAPI) => {
    try {
      const response = await productService.getAll(params);
      return response.data; // Trả về PagingResponse
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.message);
    }
  },
);
