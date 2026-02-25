"use client";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Info, AlertCircle } from "lucide-react";
import { ToastType } from "@/context/ToastContext";

interface ToastProps {
  id: string;
  message: string;
  type: ToastType;
  duration: number;
  icon?: React.ReactNode;
  onClose: () => void;
}

export const Toast = ({
  message,
  type,
  duration,
  icon,
  onClose,
}: ToastProps) => {
  // Logic tự đóng
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  // Icon mặc định nếu không truyền custom icon
  const defaultIcons = {
    success: <Check size={14} className="text-white" />,
    error: <X size={14} className="text-white" />,
    info: <Info size={14} className="text-white" />,
    custom: <AlertCircle size={14} className="text-white" />,
  };

  return (
    <AnimatePresence>
      <motion.div
        layout
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto"
      >
        <div className="bg-[#111] text-white px-6 py-4 shadow-2xl flex items-center gap-4 min-w-[300px] justify-between border border-white/5">
          <div className="flex items-center gap-3">
            {/* Dấu gạch dọc trang trí */}
            <span
              className={`w-[2px] h-4 ${
                type === "error"
                  ? "bg-red-500"
                  : type === "success"
                    ? "bg-green-500"
                    : "bg-white/20"
              }`}
            ></span>

            <span className="text-[10px] font-bold uppercase tracking-[0.2em] leading-none pt-0.5">
              {message}
            </span>
          </div>

          {/* Ưu tiên hiển thị Icon Custom (JSX) nếu có, nếu không thì dùng Default */}
          <div className="opacity-70">{icon || defaultIcons[type]}</div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
