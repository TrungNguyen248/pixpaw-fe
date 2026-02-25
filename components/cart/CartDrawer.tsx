"use client";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { RootState, AppDispatch } from "@/store/store";
import {
  toggleCart,
  updateCartQuantity,
  removeFromCart,
  toggleSelectItem,
  toggleSelectAll,
} from "@/store/features/cartSlice";
import { X, Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { checkoutService } from "@/services/checkout.service";
import { useState } from "react";
import { useConfirm } from "@/context/ConfirmContext";

export default function CartDrawer() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { items, selectedItems, isOpen } = useSelector(
    (state: RootState) => state.cart,
  );
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const { confirm } = useConfirm();

  const isAllSelected =
    items.length > 0 &&
    items.every((item) => selectedItems.includes(item.cart_item_id));

  // 1. Lọc ra các item (kèm quantity) dựa trên ID đã chọn
  const itemsToCheckout = items.filter((item) =>
    selectedItems.includes(item.cart_item_id),
  );

  // 2. Tính tổng tiền của các item ĐÃ CHỌN
  const selectedTotal = itemsToCheckout.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  // Formatter tiền tệ
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);

  const handleIncrease = (item: any) => {
    dispatch(
      updateCartQuantity({
        cart_item_id: item.cart_item_id,
        quantity: item.quantity + 1,
      }),
    );
  };

  const handleDecrease = (item: any) => {
    if (item.quantity > 1) {
      dispatch(
        updateCartQuantity({
          cart_item_id: item.cart_item_id,
          quantity: item.quantity - 1,
        }),
      );
    } else {
      confirm({
        title: "Xóa sản phẩm?",
        message: `Bạn chắc chắn xóa "${item.name}" khỏi giỏ hàng?`,
        confirmText: "Xác nhận",
        cancelText: "Không",
        type: "danger", // Màu đỏ cảnh báo
        onConfirm: () => {
          // Hành động khi user bấm "Remove"
          dispatch(removeFromCart(item.cart_item_id));
        },
      });
    }
  };

  // --- [QUAN TRỌNG] XỬ LÝ CHECKOUT ---
  const handleCheckout = async () => {
    // 1. Lọc ra các item đang được chọn trong Redux
    const itemsToCheckout = items.filter((item) =>
      selectedItems.includes(item.cart_item_id),
    );

    if (itemsToCheckout.length === 0) {
      alert("Please select at least one item.");
      return;
    }
    try {
      setIsCheckingOut(true);

      // 2. Map dữ liệu về format backend cần: { variant_id, quantity }
      const payload = itemsToCheckout.map((item) => ({
        variant_id: item.variant_id, // Đảm bảo CartItem trong Redux có trường này
        quantity: item.quantity,
      }));

      // 3. Gọi API
      const res: any = await checkoutService.initSession(payload);

      // 4. Đóng Cart Drawer và chuyển trang
      dispatch(toggleCart());
      router.push(`/checkout?session_id=${res.session_id}`);
    } catch (error: any) {
      console.error("Checkout error:", error);
      alert(error.response?.data?.error || "Failed to initialize checkout");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(toggleCart())}
            className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 h-full w-full md:w-[450px] bg-white z-[70] shadow-2xl flex flex-col"
          >
            {/* Header: Checkbox Select All */}
            <div className="flex items-center justify-between p-6 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={() => dispatch(toggleSelectAll())}
                  className="accent-black w-4 h-4 cursor-pointer"
                />
                <h2 className="text-xl text-black font-serif italic">
                  Giỏ hàng ({items.length})
                </h2>
              </div>
              <button
                onClick={() => dispatch(toggleCart())}
                className="p-2 hover:bg-stone-100 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            {/* List Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="text-center py-20 h-full flex justify-center items-center text-stone-500">
                  Giỏ hàng của bạn hiện trống
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.cart_item_id} className="flex gap-4">
                    {/* Checkbox từng món */}
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.cart_item_id)}
                        onChange={() =>
                          dispatch(toggleSelectItem(item.cart_item_id))
                        }
                        className="accent-black w-4 h-4 cursor-pointer"
                      />
                    </div>

                    {/* Ảnh */}
                    <div className="w-20 h-24 bg-stone-100 relative shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="object-cover"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-[#111] line-clamp-1">
                          {item.name}
                        </h3>
                        <p className="text-xs text-stone-500 mt-1">
                          {item.color} / {item.size}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center border border-stone-200">
                          <button
                            onClick={() => handleDecrease(item)}
                            className="p-1 hover:bg-stone-100"
                          >
                            <Minus size={12} className="text-black" />
                          </button>
                          <span className="text-xs text-black font-bold w-6 text-center tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleIncrease(item)}
                            className="p-1 hover:bg-stone-100"
                          >
                            <Plus size={12} className="text-black" />
                          </button>
                        </div>
                        <div className="text-sm font-bold text-black">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-stone-100 bg-stone-50">
                <div className="flex justify-between items-center mb-4 text-sm">
                  <span className="text-stone-500">
                    Selected Total ({selectedItems.length})
                  </span>
                  <span className="font-bold text-lg">
                    {formatPrice(selectedTotal)}
                  </span>
                </div>
                <button
                  onClick={handleCheckout}
                  disabled={selectedItems.length === 0 || isCheckingOut}
                  className="block w-full bg-[#111] text-white text-center py-4 text-xs font-bold uppercase tracking-[0.2em] hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCheckingOut ? "Processing..." : `Checkout`}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
