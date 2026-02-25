"use client";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setAuthenticated } from "@/store/features/authSlice"; // Action lấy thông tin user
import { initCart } from "@/store/features/cartSlice"; // Action lấy giỏ hàng
import Cookies from "js-cookie";

// Tạo một component con để dùng được useDispatch
const AppInitializer = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch<any>();

  useEffect(() => {
    // 1. Kiểm tra xem có token trong cookie không
    const token = Cookies.get("accessToken");

    if (token) {
      // Nếu có token -> Gọi API lấy thông tin user -> Redux tự cập nhật isAuthenticated = true
      dispatch(setAuthenticated(true));
    }

    // 2. Khởi tạo giỏ hàng (Logic Guest/User tự xử lý trong thunk initCart rồi)
    dispatch(initCart());
  }, [dispatch]);

  return <>{children}</>;
};

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AppInitializer>{children}</AppInitializer>
    </Provider>
  );
}
