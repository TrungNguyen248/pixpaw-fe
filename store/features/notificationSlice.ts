import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type NotificationType = "success" | "error" | "info";

interface NotificationState {
  isOpen: boolean;
  message: string;
  type: NotificationType;
}

const initialState: NotificationState = {
  isOpen: false,
  message: "",
  type: "info",
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    showNotification: (
      state,
      action: PayloadAction<{ message: string; type?: NotificationType }>,
    ) => {
      state.isOpen = true;
      state.message = action.payload.message;
      state.type = action.payload.type || "info";
    },
    hideNotification: (state) => {
      state.isOpen = false;
    },
  },
});

export const { showNotification, hideNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
