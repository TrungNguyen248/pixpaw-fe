"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, AlertCircle } from "lucide-react";

// 1. Định nghĩa kiểu dữ liệu cho options
interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "info" | "warning";
  onConfirm: () => void;
  onCancel?: () => void;
}

interface ConfirmContextType {
  confirm: (options: ConfirmOptions) => void;
  close: () => void;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

// 2. Component Provider (Bọc toàn bộ App)
export const ConfirmProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions>({
    title: "",
    message: "",
    onConfirm: () => {},
  });

  // Hàm gọi popup
  const confirm = useCallback((opts: ConfirmOptions) => {
    setOptions(opts);
    setIsOpen(true);
  }, []);

  // Hàm đóng popup
  const close = useCallback(() => {
    setIsOpen(false);
    if (options.onCancel) options.onCancel();
  }, [options]);

  const handleConfirm = useCallback(() => {
    setIsOpen(false);
    options.onConfirm();
  }, [options]);

  return (
    <ConfirmContext.Provider value={{ confirm, close }}>
      {children}

      {/* 3. Phần UI của Popup (Render Global) */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Backdrop (Nền tối) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative bg-white w-full max-w-md p-8 shadow-2xl border border-stone-100 flex flex-col items-center text-center"
            >
              {/* Icon trang trí */}
              <div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center mb-4 text-[#111]">
                <AlertCircle size={24} strokeWidth={1.5} />
              </div>

              <h3 className="text-2xl font-serif italic text-[#111] mb-2">
                {options.title}
              </h3>

              <p className="text-sm text-stone-500 font-light mb-8 leading-relaxed">
                {options.message}
              </p>

              <div className="flex gap-3 w-full">
                <button
                  onClick={close}
                  className="flex-1 py-3 border border-stone-200 text-xs text-gray-500 font-bold uppercase tracking-[0.2em] hover:bg-stone-50 transition-colors"
                >
                  {options.cancelText || "Cancel"}
                </button>

                <button
                  onClick={handleConfirm}
                  className={`flex-1 py-3 text-white text-xs font-bold uppercase tracking-[0.2em] transition-colors ${
                    options.type === "danger"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-[#111] hover:bg-black/90"
                  }`}
                >
                  {options.confirmText || "Confirm"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
};

// 4. Custom Hook để dùng ở mọi nơi
export const useConfirm = () => {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error("useConfirm must be used within a ConfirmProvider");
  }
  return context;
};
