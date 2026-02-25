import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./features/cartSlice";
import customReducer from "./features/customSlice";
import productReducer from "./features/productSlice";
import authReducer from "./features/authSlice";
import notificationReducer from "./features/notificationSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    customization: customReducer,
    product: productReducer,
    notification: notificationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
