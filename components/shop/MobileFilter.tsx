"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Category } from "@/types/product";
import { ChevronDown, ChevronRight, X } from "lucide-react";

interface MobileFilterProps {
  // Data
  categories: Category[];
  totalResults: number;

  // Filter States
  activeCategoryId: number;
  activeSort: string;
  priceRange: { min: number; max: number };

  // Handlers
  onCategoryChange: (id: number) => void;
  onSortChange: (value: string) => void;
  onPriceChange: (min: number, max: number) => void;
  onClear: () => void; // Hàm reset toàn bộ
}

// Component hiển thị danh mục đệ quy cho Mobile
const MobileCategoryItem = ({
  category,
  activeId,
  onSelect,
}: {
  category: Category;
  activeId: number;
  onSelect: (id: number) => void;
}) => {
  const hasChildren = category.children && category.children.length > 0;
  const isChildActive = category.children?.some((c) => c.id === activeId);
  const isActive = category.id === activeId;

  // Mặc định mở nếu đang chọn nó hoặc con của nó
  const [isOpen, setIsOpen] = useState(isActive || isChildActive);

  return (
    <div className="border-b border-stone-50 last:border-none">
      <div className="flex items-center justify-between py-3">
        <button
          onClick={() => onSelect(category.id)}
          className={`text-sm flex-1 text-left transition-colors ${
            isActive ? "font-bold text-black" : "text-stone-600"
          }`}
        >
          {category.name}
        </button>

        {hasChildren && (
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-stone-400 active:text-black"
          >
            {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        )}
      </div>

      <AnimatePresence>
        {hasChildren && isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-stone-50/50 rounded-lg mb-2"
          >
            <ul className="px-4 py-2 space-y-3">
              {category.children!.map((child) => (
                <li key={child.id}>
                  <button
                    onClick={() => onSelect(child.id)}
                    className={`text-sm w-full text-left ${
                      activeId === child.id
                        ? "font-bold text-black"
                        : "text-stone-500"
                    }`}
                  >
                    {child.name}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function MobileFilter({
  categories,
  totalResults,
  activeCategoryId,
  activeSort,
  priceRange,
  onCategoryChange,
  onSortChange,
  onPriceChange,
  onClear,
}: MobileFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Khóa cuộn trang body khi mở Drawer
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Logic kiểm tra active price
  const isAllPrices = priceRange.min === 0 && priceRange.max === 0;
  const isBelow500 = priceRange.min === 0 && priceRange.max === 500000;
  const isAbove500 = priceRange.min === 500000 && priceRange.max === 0;

  return (
    <>
      {/* FAB Trigger Button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 md:hidden w-full px-6 flex justify-center pointer-events-none">
        <button
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto shadow-2xl bg-[#111] text-white px-8 py-3 rounded-full flex items-center gap-3 active:scale-95 transition-transform border border-white/10 backdrop-blur-md"
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.2em]">
            Filter & Sort
          </span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm md:hidden"
            />

            {/* Content Container */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 w-full bg-white z-[60] rounded-t-[24px] overflow-hidden flex flex-col h-[90vh] md:hidden"
            >
              {/* Header */}
              <div className="flex justify-between items-center p-5 border-b border-stone-100 bg-white sticky top-0 z-10">
                <h3 className="text-xl font-serif italic text-[#111]">
                  Refine Selection
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-stone-400 hover:text-black bg-stone-50 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-10 pb-32 custom-scrollbar">
                {/* 1. SORT OPTIONS */}
                <section>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4 text-[#999]">
                    Sort By
                  </h4>
                  <div className="space-y-3">
                    {[
                      { label: "Newest In", value: "newest" },
                      { label: "Price: Low to High", value: "price_asc" },
                      { label: "Price: High to Low", value: "price_desc" },
                      { label: "Best Selling", value: "best_selling" },
                    ].map((opt) => (
                      <label
                        key={opt.value}
                        className="flex items-center justify-between py-2 cursor-pointer active:bg-stone-50"
                      >
                        <span
                          className={`text-sm ${activeSort === opt.value ? "font-bold text-black" : "text-stone-600"}`}
                        >
                          {opt.label}
                        </span>
                        <input
                          type="radio"
                          name="mobile_sort"
                          className="accent-black w-4 h-4"
                          checked={activeSort === opt.value}
                          onChange={() => onSortChange(opt.value)}
                        />
                      </label>
                    ))}
                  </div>
                </section>

                <hr className="border-stone-100" />

                {/* 2. PRICE FILTER */}
                <section>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4 text-[#999]">
                    Price Range
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => onPriceChange(0, 0)}
                      className={`py-3 text-xs border rounded-lg transition-all ${
                        isAllPrices
                          ? "border-black bg-black text-white font-bold"
                          : "border-stone-200 text-stone-600"
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => onPriceChange(0, 500000)}
                      className={`py-3 text-xs border rounded-lg transition-all ${
                        isBelow500
                          ? "border-black bg-black text-white font-bold"
                          : "border-stone-200 text-stone-600"
                      }`}
                    >
                      &lt; 500k
                    </button>
                    <button
                      onClick={() => onPriceChange(500000, 0)}
                      className={`py-3 text-xs border rounded-lg transition-all ${
                        isAbove500
                          ? "border-black bg-black text-white font-bold"
                          : "border-stone-200 text-stone-600"
                      }`}
                    >
                      &gt; 500k
                    </button>
                  </div>
                </section>

                <hr className="border-stone-100" />

                {/* 3. CATEGORIES */}
                <section>
                  <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4 text-[#999]">
                    Categories
                  </h4>
                  <div className="space-y-1">
                    {/* All Products Button */}
                    <button
                      onClick={() => onCategoryChange(0)}
                      className={`w-full text-left py-3 text-sm border-b border-stone-50 ${
                        activeCategoryId === 0
                          ? "font-bold text-black"
                          : "text-stone-600"
                      }`}
                    >
                      All Products
                    </button>

                    {/* Dynamic Categories */}
                    {categories.map((cat) => (
                      <MobileCategoryItem
                        key={cat.id}
                        category={cat}
                        activeId={activeCategoryId}
                        onSelect={onCategoryChange}
                      />
                    ))}
                  </div>
                </section>
              </div>

              {/* Sticky Footer */}
              <div className="p-6 border-t border-stone-100 bg-white/90 backdrop-blur-md absolute bottom-0 w-full flex gap-3">
                <button
                  onClick={onClear}
                  className="flex-1 py-4 border border-stone-200 text-[#111] text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-stone-50 rounded-sm"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex-[2] py-4 bg-[#111] text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-black/90 shadow-lg rounded-sm"
                >
                  View {totalResults} Items
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
