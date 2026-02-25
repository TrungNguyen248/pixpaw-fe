import { useToastContext, ToastOptions } from "@/context/ToastContext";
import { ReactNode } from "react";

export const useToast = () => {
  const { show } = useToastContext();

  return {
    // Gọi cơ bản: toast.success("Thành công")
    // Gọi nâng cao: toast.success("Xong", { duration: 5000, icon: <MyIcon /> })
    success: (message: string, options?: ToastOptions) =>
      show(message, "success", options),

    error: (message: string, options?: ToastOptions) =>
      show(message, "error", options),

    info: (message: string, options?: ToastOptions) =>
      show(message, "info", options),

    // Dùng cho trường hợp custom hoàn toàn
    custom: (message: string, icon: ReactNode, options?: ToastOptions) =>
      show(message, "custom", { ...options, icon }),
  };
};
