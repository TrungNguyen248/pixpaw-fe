"use client";
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { Toast } from "@/components/ui/Toast";

// Định nghĩa kiểu dữ liệu cho Toast
export type ToastType = "success" | "error" | "info" | "custom";

export interface ToastOptions {
  duration?: number; // Thời gian tự đóng (ms)
  icon?: ReactNode; // Icon tùy chỉnh (JSX)
}

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  duration: number;
  icon?: ReactNode;
}

interface ToastContextType {
  show: (message: string, type?: ToastType, options?: ToastOptions) => void;
  close: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Hàm hiển thị Toast
  const show = useCallback(
    (message: string, type: ToastType = "info", options?: ToastOptions) => {
      const id = Math.random().toString(36).substring(2, 9);
      const duration = options?.duration || 3000; // Mặc định 3s

      const newToast: ToastItem = {
        id,
        message,
        type,
        duration,
        icon: options?.icon,
      };

      // Thêm vào danh sách (ở đây mình làm kiểu Single Toast - cái mới đè cái cũ để giữ style Minimalist)
      // Nếu muốn Stack (xếp chồng), dùng: setToasts((prev) => [...prev, newToast]);
      setToasts([newToast]);
    },
    [],
  );

  // Hàm đóng Toast
  const close = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ show, close }}>
      {children}
      {/* Render Toast Container ở đây */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 items-center pointer-events-none">
        {toasts.map((toast) => (
          <Toast key={toast.id} {...toast} onClose={() => close(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToastContext = () => {
  const context = useContext(ToastContext);
  if (!context)
    throw new Error("useToastContext must be used within ToastProvider");
  return context;
};
