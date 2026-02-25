"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { addToCart } from "@/store/features/cartSlice"; // Đảm bảo đường dẫn đúng
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

// Components
import ProductGallery from "@/components/shop/ProductGallery";
import ProductDetailSkeleton from "@/components/skeletons/ProductDetailSkeleton";

// Services & Types
import { productService } from "@/services/product.service";
import { Product, ProductVariant } from "@/types/product";
import { checkoutService } from "@/services/checkout.service";
import { Loader2 } from "lucide-react";

// Interface cho Animation bay
interface FlyAnimationState {
  src: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useDispatch();
  const router = useRouter();
  // --- 1. STATE QUẢN LÝ DỮ LIỆU ---
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  // State lựa chọn biến thể (Tách màu và size để dễ quản lý UI)
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  // State Animation
  const [flyState, setFlyState] = useState<FlyAnimationState | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // --- 2. FETCH DATA & AUTO SELECT ---
  useEffect(() => {
    if (!slug) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await productService.getDetail(slug);
        const productData = res.data;
        setProduct(productData);

        // Logic tự động chọn biến thể đầu tiên còn hàng (hoặc cái đầu tiên tìm thấy)
        if (productData.variants && productData.variants.length > 0) {
          // Ưu tiên tìm cái còn hàng
          const defaultVariant =
            productData.variants.find((v) => v.stock_quantity > 0) ||
            productData.variants[0];

          if (defaultVariant) {
            setSelectedColor(defaultVariant.color);
            setSelectedSize(defaultVariant.size);
          }
        }
      } catch (error) {
        console.error("Failed to fetch product", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  // --- 3. LOGIC TÍNH TOÁN (MEMO) ---

  // A. Lấy danh sách màu unique để hiển thị
  const uniqueColors = useMemo(() => {
    if (!product?.variants) return [];
    const colors = new Set<string>();
    return product.variants
      .filter((v) => {
        if (colors.has(v.color)) return false;
        colors.add(v.color);
        return true;
      })
      .map((v) => v.color);
  }, [product]);

  // B. Lấy danh sách Size khả dụng dựa trên màu đang chọn
  const availableSizes = useMemo(() => {
    if (!product?.variants || !selectedColor) return [];
    return product.variants
      .filter((v) => v.color === selectedColor)
      .map((v) => ({
        size: v.size,
        stock: v.stock_quantity,
        id: v.id,
      }));
  }, [product, selectedColor]);

  // C. Xác định chính xác Variant đang được chọn (Active Variant)
  const activeVariant = useMemo(() => {
    return product?.variants?.find(
      (v) => v.color === selectedColor && v.size === selectedSize,
    );
  }, [product, selectedColor, selectedSize]);

  // D. Tính giá hiển thị (Base Price + Adjustment)
  const displayPrice = useMemo(() => {
    if (!product) return 0;
    const adjustment = activeVariant?.price_adjustment || 0;
    return product.base_price + adjustment;
  }, [product, activeVariant]);

  // --- 4. HANDLERS ---
  const handleBuyNow = async () => {
    if (!product || !activeVariant) return;

    try {
      setIsBuyingNow(true);

      // 1. Gọi API Backend để khởi tạo Session
      const res = await checkoutService.initSession([
        {
          variant_id: activeVariant.id,
          quantity: 1,
        },
      ]);
      console.log("res", res);
      // 2. Lấy Session ID từ response

      // 3. Chuyển hướng sang trang Checkout với ID
      router.push(`/checkout?session_id=${res.session_id}`);
    } catch (error: any) {
      console.error("Buy now error:", error);
      alert(error.response?.data?.error || "Failed to process checkout");
    } finally {
      setIsBuyingNow(false);
    }
  };

  // Chọn màu
  const handleColorSelect = (color: string) => {
    setSelectedColor(color);

    // Logic thông minh: Khi đổi màu, nếu size cũ không có ở màu mới -> Reset về size đầu tiên của màu mới
    const variantsOfNewColor =
      product?.variants?.filter((v) => v.color === color) || [];
    const isSizeAvailable = variantsOfNewColor.some(
      (v) => v.size === selectedSize,
    );

    if (!isSizeAvailable && variantsOfNewColor.length > 0) {
      // Ưu tiên chọn size còn hàng
      const inStockSize = variantsOfNewColor.find((v) => v.stock_quantity > 0);
      setSelectedSize(
        inStockSize ? inStockSize.size : variantsOfNewColor[0].size,
      );
    }
  };

  // Click Add to Cart
  const handleAddToCart = () => {
    if (!product || !activeVariant) return;

    if (buttonRef.current) {
      const btnRect = buttonRef.current.getBoundingClientRect();
      const cartIcon = document.getElementById("cart-btn");

      if (cartIcon) {
        const cartRect = cartIcon.getBoundingClientRect();
        // Kích hoạt animation bay
        setFlyState({
          src: product.images?.[0] || "",
          startX: btnRect.left + btnRect.width / 2,
          startY: btnRect.top + btnRect.height / 2,
          endX: cartRect.left,
          endY: cartRect.top + cartRect.height / 2,
        });
      } else {
        // Nếu không tìm thấy icon giỏ hàng (mobile?), thêm luôn không cần bay
        onFlyComplete();
      }
    }
  };

  // Khi animation kết thúc -> Dispatch Action
  const onFlyComplete = () => {
    if (!product || !activeVariant) return;
    setFlyState(null);

    // [QUAN TRỌNG] Gửi payload đúng format yêu cầu
    dispatch(
      addToCart({
        // 1. Trường bắt buộc cho API (Backend DTO)
        product_variant_id: activeVariant.id,
        quantity: 1,

        // 2. Trường dùng để hiển thị UI ngay lập tức (Optimistic UI & Guest Cart)
        product: product,
        variant: activeVariant,
      }),
    );
  };

  // --- 5. RENDER ---

  if (loading) return <ProductDetailSkeleton />;
  if (!product)
    return (
      <div className="min-h-screen pt-32 text-center">Product not found</div>
    );

  const CLONE_SIZE = 60; // Kích thước ảnh bay

  return (
    <div className="min-h-screen bg-white pt-28 pb-20">
      {/* --- ANIMATION ELEMENT (Ảnh bay) --- */}
      <AnimatePresence>
        {flyState && (
          <motion.img
            src={flyState.src}
            initial={{
              position: "fixed",
              top: flyState.startY - CLONE_SIZE / 2,
              left: flyState.startX - CLONE_SIZE / 2,
              width: CLONE_SIZE,
              height: CLONE_SIZE,
              borderRadius: "50%",
              opacity: 0,
              scale: 0,
              zIndex: 9999,
              objectFit: "cover",
            }}
            animate={{
              top: [flyState.startY, flyState.startY - 50, flyState.endY],
              left: [flyState.startX, flyState.startX + 50, flyState.endX],
              scale: [1, 1.2, 0.2],
              opacity: [1, 1, 0.5],
            }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            onAnimationComplete={onFlyComplete}
            className="pointer-events-none border-2 border-white shadow-xl rounded-full"
          />
        )}
      </AnimatePresence>

      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* LEFT: GALLERY */}
          <div className="lg:col-span-7">
            <ProductGallery
              images={product.images || []}
              productName={product.name}
            />
          </div>

          {/* RIGHT: INFO */}
          <div className="lg:col-span-5 space-y-8 sticky top-32 h-fit">
            {/* Header: Name, Price, Stock Status */}
            <div className="border-b border-stone-100 pb-8">
              <h1 className="text-4xl md:text-5xl font-serif italic mb-4 text-[#111]">
                {product.name}
              </h1>
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-[#111]">
                  {displayPrice.toLocaleString("vi-VN")}đ
                </span>

                {activeVariant && activeVariant.stock_quantity > 0 ? (
                  <span className="px-3 py-1 bg-[#F5F5F0] text-[10px] font-bold uppercase tracking-widest text-[#555] rounded-full">
                    In Stock ({activeVariant.stock_quantity})
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-red-50 text-[10px] font-bold uppercase tracking-widest text-red-500 rounded-full">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="text-stone-600 leading-relaxed font-light">
              {product.description}
            </p>

            {/* --- SELECTORS --- */}
            <div className="space-y-6">
              {/* 1. Color Selector */}
              {uniqueColors.length > 0 && (
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999] mb-3 block">
                    Color: <span className="text-black">{selectedColor}</span>
                  </label>
                  <div className="flex gap-3">
                    {uniqueColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => handleColorSelect(color)}
                        className={`w-10 h-10 rounded-full border transition-all ${
                          selectedColor === color
                            ? "ring-1 ring-black ring-offset-2 border-transparent scale-110"
                            : "border-stone-200 hover:scale-105"
                        }`}
                        style={{
                          backgroundColor:
                            color.toLowerCase() === "olive" ? "#808000" : color,
                        }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Size Selector (Chỉ hiện size của màu đang chọn) */}
              {selectedColor && availableSizes.length > 0 && (
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999] mb-3 block">
                    Size: <span className="text-black">{selectedSize}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableSizes.map((item) => (
                      <button
                        key={item.id}
                        onClick={() =>
                          item.stock > 0 && setSelectedSize(item.size)
                        }
                        disabled={item.stock === 0}
                        className={`min-w-[40px] h-10 px-3 border text-xs font-bold transition-all flex items-center justify-center ${
                          selectedSize === item.size
                            ? "bg-black text-white border-black"
                            : item.stock === 0
                              ? "bg-stone-100 text-stone-300 border-stone-100 cursor-not-allowed decoration-slice line-through"
                              : "bg-white text-black border-stone-200 hover:border-black"
                        }`}
                      >
                        {item.size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* --- ACTION BUTTON --- */}
            <div className="pt-8">
              <button
                ref={buttonRef}
                onClick={handleAddToCart}
                disabled={
                  !!flyState ||
                  !activeVariant ||
                  activeVariant.stock_quantity === 0
                }
                className="w-full bg-[#111] text-white py-5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-black/90 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
              >
                {/* Text bình thường */}
                <span
                  className={`transition-opacity duration-300 ${flyState ? "opacity-0" : "opacity-100"}`}
                >
                  {!selectedColor || !selectedSize
                    ? "Select Options"
                    : !activeVariant || activeVariant.stock_quantity === 0
                      ? "Out of Stock"
                      : "Add to Bag"}
                </span>

                {/* Text khi đang bay (Adding...) */}
                <span
                  className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${flyState ? "opacity-100" : "opacity-0"}`}
                >
                  Adding...
                </span>
              </button>
              <button
                onClick={handleBuyNow}
                disabled={
                  !activeVariant ||
                  activeVariant.stock_quantity === 0 ||
                  isBuyingNow
                }
                className="w-full bg-white text-black py-5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-black/90 hover:text-white transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group mt-4 border-2 border-black"
              >
                {isBuyingNow ? (
                  <>
                    <Loader2 className="animate-spin w-4 h-4" /> Processing...
                  </>
                ) : (
                  "Buy Now"
                )}
              </button>
              {/* Trust Badges */}
              <div className="flex gap-4 justify-center text-[10px] uppercase tracking-widest text-stone-400 mt-4">
                <span className="flex items-center gap-2">Free Shipping</span>
                <span className="flex items-center gap-2">Secure Payment</span>
              </div>
            </div>

            {/* --- ACCORDION INFO --- */}
            <div className="border-t border-stone-100 mt-10">
              {["Details", "Delivery", "Returns"].map((item) => (
                <details
                  key={item}
                  className="group py-4 border-b border-stone-100 cursor-pointer"
                >
                  <summary className="flex justify-between items-center text-xs font-bold uppercase tracking-widest list-none outline-none">
                    {item}
                    <span className="transition-transform duration-300 group-open:rotate-45 text-lg font-light">
                      +
                    </span>
                  </summary>
                  <div className="overflow-hidden h-0 group-open:h-auto transition-all">
                    <p className="pt-4 pb-2 text-xs text-stone-500 leading-relaxed font-light">
                      {item === "Details" &&
                        "Handcrafted with premium materials. Designed for modern lifestyle."}
                      {item === "Delivery" &&
                        "Free shipping on orders over 1.000.000đ. Delivery within 3-5 business days."}
                      {item === "Returns" &&
                        "Easy returns within 30 days. No questions asked."}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
