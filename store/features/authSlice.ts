import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authService } from "@/services/auth.service";
import { User } from "@/types/auth";
import Cookies from "js-cookie";

// Thunk Login
export const loginUser = createAsyncThunk(
  "auth/login",
  async (data: any, thunkAPI) => {
    try {
      const response = await authService.login(data);
      return response; // { token, user }
    } catch (error: any) {
      if (error.code === 401) {
        return thunkAPI.rejectWithValue(error.message || "Đăng nhập thất bại");
      }
      return thunkAPI.rejectWithValue(error.message || "Đăng nhập thất bại");
    }
  },
);

// Thunk Register
export const registerUser = createAsyncThunk(
  "auth/register",
  async (data: any, thunkAPI) => {
    try {
      await authService.register(data);
      // Đăng ký xong có thể tự login luôn hoặc bắt user login lại
      return data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.message || "Đăng ký thất bại");
    }
  },
);

// Thunk lấy Profile (dùng khi Reload trang)
export const fetchProfile = createAsyncThunk(
  "auth/profile",
  async (_, thunkAPI) => {
    try {
      const token = Cookies.get("accessToken");
      if (!token) return thunkAPI.rejectWithValue("No token");
      const response = await authService.getProfile();
      return response.data; // Trả về User object
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.message);
    }
  },
);

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      authService.logout();
      state.user = null;
      state.isAuthenticated = false;
    },
    setAuthenticated: (state, action) => {
      state.isAuthenticated = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // LOGIN
    builder.addCase(loginUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // FETCH PROFILE
    builder.addCase(fetchProfile.fulfilled, (state, action) => {
      state.isAuthenticated = true;
      state.user = action.payload;
    });
    builder.addCase(fetchProfile.rejected, (state) => {
      state.isAuthenticated = false;
      state.user = null;
    });
  },
});

export const { logout, clearError, setAuthenticated } = authSlice.actions;
export default authSlice.reducer;
