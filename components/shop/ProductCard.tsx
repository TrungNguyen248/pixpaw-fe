"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Product } from "@/types/product";
import { useState } from "react";

// Helper format tiền tệ
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

export default function ProductCard({ product }: { product: Product }) {
  // Logic lấy ảnh an toàn
  const mainImage = product.images?.[0] || "/placeholder.jpg"; // Nên có ảnh mặc định
  const hoverImage = product.images?.[1] || mainImage;

  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="group block cursor-pointer"
    >
      <Link
        href={`/product/${product.slug}`}
        className="group block cursor-pointer"
      >
        <div className="relative overflow-hidden bg-[#F0F0F0] aspect-[3/4] rounded-sm">
          {/* Badges: New / Best Seller */}
          <div className="absolute top-2 left-2 z-20 flex flex-col gap-1">
            {!imageLoaded && (
              <div className="absolute inset-0 bg-gray-200 animate-pulse z-0" />
            )}

            {product.is_new && (
              <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider">
                New
              </span>
            )}
            {product.is_best_seller && (
              <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider">
                Hot
              </span>
            )}
          </div>

          {/* Ảnh chính */}
          <motion.img
            src={mainImage}
            alt={product.name}
            onLoad={() => setImageLoaded(true)}
            initial={{ opacity: 0 }}
            animate={{ opacity: imageLoaded ? 1 : 0 }}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105 z-10"
          />

          {/* Ảnh Hover */}
          <motion.img
            src={hoverImage}
            alt={`${product.name} hover`}
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100 group-hover:scale-105 z-20"
          />

          {/* Quick Add Button */}
          <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 hidden md:block z-10">
            <button
              className="w-full bg-white text-black border border-black/10 shadow-lg text-[10px] font-bold uppercase tracking-[0.2em] py-3 hover:bg-black hover:text-white transition-colors"
              onClick={(e) => {
                e.preventDefault(); // Chặn việc click link
                console.log("Quick add:", product.id);
              }}
            >
              {product.is_customizable ? "Customize" : "+ Quick Add"}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-1">
          <h3 className="text-sm font-medium text-[#111111] leading-snug group-hover:underline underline-offset-4 decoration-1 line-clamp-2 min-h-[2.5em]">
            {product.name}
          </h3>

          <div className="flex justify-between items-end">
            <p className="text-xs text-[#666] font-light">
              {product.category_name || "Uncategorized"}
            </p>
            <p className="text-sm font-bold text-[#111111] tabular-nums">
              {formatCurrency(product.base_price)}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
