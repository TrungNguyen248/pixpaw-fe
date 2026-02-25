"use client";
import { Category } from "@/types/product";
import { Search, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface FilterSidebarProps {
  categories: Category[];
  activeCategoryId: number;
  onCategoryChange: (id: number) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  priceRange: { min: number; max: number };
  onPriceChange: (min: number, max: number) => void;
}

// Component hiển thị từng Item danh mục (có thể mở rộng đệ quy)
const CategoryItem = ({
  category,
  activeId,
  onSelect,
}: {
  category: Category;
  activeId: number;
  onSelect: (id: number) => void;
}) => {
  // Kiểm tra xem category này có con không
  const hasChildren = category.children && category.children.length > 0;

  // Tự động mở nếu đang chọn category này hoặc con của nó
  // Logic: Active là chính nó HOẶC Active nằm trong danh sách con
  const isChildActive = category.children?.some((c) => c.id === activeId);
  const isActive = category.id === activeId;

  // State mở rộng/thu gọn (Mặc định mở nếu có con đang active)
  const [isOpen, setIsOpen] = useState(isChildActive || isActive);

  return (
    <li className="select-none">
      {/* Dòng hiển thị Parent */}
      <div className="flex items-center justify-between group">
        <button
          onClick={() => onSelect(category.id)}
          className={`text-[13px] tracking-wide transition-all duration-300 flex-1 text-left py-1 hover:pl-2 ${
            isActive
              ? "font-bold text-[#111] border-l-2 border-black pl-3"
              : "text-[#555] font-light hover:text-black"
          }`}
        >
          {category.name}
        </button>

        {/* Nút toggle mở rộng nếu có con */}
        {hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(!isOpen);
            }}
            className="p-1 text-stone-400 hover:text-black"
          >
            {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        )}
      </div>

      {/* Danh sách con (Children) */}
      <AnimatePresence>
        {hasChildren && isOpen && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden ml-4 border-l border-stone-200 pl-3 mt-1 space-y-2"
          >
            {category.children!.map((child) => (
              <li key={child.id}>
                <button
                  onClick={() => onSelect(child.id)}
                  className={`text-[12px] block w-full text-left transition-colors ${
                    activeId === child.id
                      ? "font-bold text-black"
                      : "text-stone-500 hover:text-black"
                  }`}
                >
                  {child.name}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
};

export default function FilterSidebar({
  categories,
  activeCategoryId,
  onCategoryChange,
  searchTerm,
  onSearchChange,
  priceRange,
  onPriceChange,
}: FilterSidebarProps) {
  const isAllPrices = priceRange.min === 0 && priceRange.max === 0;
  const isBelow500 = priceRange.min === 0 && priceRange.max === 500000;
  const isAbove500 = priceRange.min === 500000 && priceRange.max === 0;
  return (
    <aside className="hidden md:block w-64 h-[calc(100vh-100px)] sticky top-24 pr-8 overflow-y-auto custom-scrollbar">
      <div className="space-y-10">
        {/* --- SEARCH INPUT --- */}
        <div>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4 text-[#999]">
            Search
          </h3>
          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 text-xs focus:outline-none focus:border-black transition-colors rounded-sm"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* --- CATEGORIES (Updated) --- */}
        <div>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-6 text-[#999]">
            Collection
          </h3>
          <ul className="space-y-3">
            {/* Nút All Products */}
            <li>
              <button
                onClick={() => onCategoryChange(0)}
                className={`text-[13px] tracking-wide transition-all duration-300 hover:pl-2 w-full text-left ${
                  activeCategoryId === 0
                    ? "font-bold text-[#111] border-l-2 border-black pl-3"
                    : "text-[#555] font-light hover:text-black"
                }`}
              >
                All Products
              </button>
            </li>

            {/* Render danh sách danh mục từ API */}
            {categories.map((cat) => (
              <CategoryItem
                key={cat.id}
                category={cat}
                activeId={activeCategoryId}
                onSelect={onCategoryChange}
              />
            ))}
          </ul>
        </div>

        {/* --- PRICE RANGE --- */}
        <div>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-6 text-[#999]">
            Price
          </h3>
          <div className="space-y-3">
            {/* 1. All Prices */}
            <label className="flex items-center gap-2 cursor-pointer hover:opacity-70 text-xs transition-colors">
              <div
                className={`w-3 h-3 border border-stone-300 flex items-center justify-center ${isAllPrices ? "bg-black border-black" : "bg-white"}`}
              >
                {isAllPrices && <div className="w-1.5 h-1.5 bg-white" />}
              </div>
              <input
                type="radio"
                name="price"
                className="hidden"
                checked={isAllPrices}
                onChange={() => onPriceChange(0, 0)}
              />
              <span className={isAllPrices ? "font-bold" : ""}>All Prices</span>
            </label>

            {/* 2. < 500k */}
            <label className="flex items-center gap-2 cursor-pointer hover:opacity-70 text-xs transition-colors">
              <div
                className={`w-3 h-3 border border-stone-300 flex items-center justify-center ${isBelow500 ? "bg-black border-black" : "bg-white"}`}
              >
                {isBelow500 && <div className="w-1.5 h-1.5 bg-white" />}
              </div>
              <input
                type="radio"
                name="price"
                className="hidden"
                checked={isBelow500}
                onChange={() => onPriceChange(0, 500000)}
              />
              <span className={isBelow500 ? "font-bold" : ""}>
                &lt; 500.000đ
              </span>
            </label>

            {/* 3. > 500k */}
            <label className="flex items-center gap-2 cursor-pointer hover:opacity-70 text-xs transition-colors">
              <div
                className={`w-3 h-3 border border-stone-300 flex items-center justify-center ${isAbove500 ? "bg-black border-black" : "bg-white"}`}
              >
                {isAbove500 && <div className="w-1.5 h-1.5 bg-white" />}
              </div>
              <input
                type="radio"
                name="price"
                className="hidden"
                checked={isAbove500}
                onChange={() => onPriceChange(500000, 0)}
              />
              <span className={isAbove500 ? "font-bold" : ""}>
                &gt; 500.000đ
              </span>
            </label>
          </div>
        </div>
      </div>
    </aside>
  );
}
