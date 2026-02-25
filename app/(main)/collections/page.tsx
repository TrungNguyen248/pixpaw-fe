"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchProducts } from "@/store/thunk/productThunk";
import api from "@/utils/axios"; // Giả sử bạn có axios utils

// Components
import ProductCard from "@/components/shop/ProductCard";
import FilterSidebar from "@/components/shop/FilterSidebar";
import MobileFilter from "@/components/shop/MobileFilter";
import { Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Hooks
import useDebounce from "@/hooks/useDebounce";
import useIntersectionObserver from "@/hooks/useIntersectionObserver";
import { Category } from "@/types/product";

export default function ShopPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { items, paging, loading } = useSelector(
    (state: RootState) => state.product,
  );

  // 1. Setup Infinite Scroll Observer
  const { containerRef: loadMoreRef, isVisible } = useIntersectionObserver({
    root: null,
    rootMargin: "20px",
    threshold: 1.0,
  });

  // 2. Local States
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 12,
    search: "",
    category_id: 0,
    sort: "newest",
    min_price: 0,
    max_price: 0,
  });

  // Debounce bộ lọc (500ms) để tránh spam API
  const debouncedFilters = useDebounce(filters, 500);

  // 3. Fetch Categories lúc đầu
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res: any = await api.get("/categories");
        setCategories(res.data || []);
      } catch (err) {
        console.error("Lỗi lấy danh mục", err);
      }
    };
    fetchCats();
  }, []);

  // 4. EFFECT 1: Khi Filter/Search/Sort thay đổi -> Reset về trang 1
  useEffect(() => {
    // Scroll lên đầu grid (chừa header ra 1 xíu)
    if (items.length > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Gọi API trang 1 (Redux sẽ thay thế items cũ)
    dispatch(fetchProducts({ ...debouncedFilters, page: 1 }));

    // Đồng bộ lại state page nếu đang ở trang xa
    if (filters.page !== 1) {
      setFilters((prev) => ({ ...prev, page: 1 }));
    }
  }, [
    debouncedFilters.search,
    debouncedFilters.category_id,
    debouncedFilters.sort,
    debouncedFilters.min_price,
    debouncedFilters.max_price,
    dispatch, // Dependency safe
  ]);

  // 5. EFFECT 2: Infinite Scroll (Load More)
  useEffect(() => {
    // Nếu thấy đáy + không đang load + chưa hết trang
    if (isVisible && !loading && paging.page < paging.total_page) {
      const nextPage = paging.page + 1;

      // Update local filter state để đồng bộ
      setFilters((prev) => ({ ...prev, page: nextPage }));

      // Dispatch lấy trang tiếp theo (Redux sẽ nối thêm items)
      dispatch(fetchProducts({ ...debouncedFilters, page: nextPage }));
    }
  }, [
    isVisible,
    loading,
    paging.page,
    paging.total_page,
    debouncedFilters,
    dispatch,
  ]);

  // Handlers
  const handleClearAll = () => {
    setFilters((prev) => ({
      ...prev,
      search: "",
      category_id: 0,
      min_price: 0,
      max_price: 0,
      sort: "newest",
      page: 1,
    }));
  };

  // Logic UI Loading
  const isLoadMore = loading && items.length > 0;

  return (
    <div className="min-h-screen bg-white text-[#111]">
      <div className="h-20 md:h-20"></div>

      {/* Header */}
      <div className="px-6 md:px-12 py-8 md:py-8 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-100">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999] mb-2">
            Shop All
          </p>
          <h1 className="text-4xl md:text-5xl font-serif italic text-[#111]">
            {filters.category_id === 0
              ? "New Arrivals"
              : categories.find((c) => c.id === filters.category_id)?.name ||
                "Collection"}
          </h1>
        </div>
        <div className="text-xs text-[#555] font-light">
          Showing{" "}
          <span className="font-bold text-black">
            {paging.total || items.length}
          </span>{" "}
          results
        </div>
      </div>

      <div className="flex px-6 md:px-12 mt-4 pb-32">
        <FilterSidebar
          categories={categories}
          activeCategoryId={filters.category_id}
          onCategoryChange={(id) =>
            setFilters((prev) => ({ ...prev, category_id: id, page: 1 }))
          }
          searchTerm={filters.search}
          onSearchChange={(val) =>
            setFilters((prev) => ({ ...prev, search: val, page: 1 }))
          }
          priceRange={{ min: filters.min_price, max: filters.max_price }}
          onPriceChange={(min, max) =>
            setFilters((prev) => ({
              ...prev,
              min_price: min,
              max_price: max,
              page: 1,
            }))
          }
        />

        <main className="flex-1 w-full pl-0 md:pl-12 relative min-h-125">
          {/* Toolbar Sort Desktop */}
          <div className="hidden md:flex justify-end mb-8 items-center">
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-widest text-[#999]">
                Sort by
              </span>
              <select
                value={filters.sort}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sort: e.target.value,
                    page: 1,
                  }))
                }
                className="bg-transparent border-none text-xs font-bold text-[#111] focus:ring-0 cursor-pointer uppercase tracking-wider outline-none"
              >
                <option value="newest">Newest</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="best_selling">Best Selling</option>
              </select>
            </div>
          </div>

          {/* Loading Overlay (Khi filter) */}
          <AnimatePresence>
            {loading && items.length > 0 && !isVisible && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-white/60 z-10 flex items-start justify-center pt-20 backdrop-blur-[1px]"
              >
                <div className="bg-white p-3 rounded-full shadow-xl border border-stone-100">
                  <Loader2 className="w-6 h-6 animate-spin text-black" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Product Grid */}
          {items.length === 0 && !loading ? (
            <div className="py-20 text-center text-stone-500">
              <p>No products found matching your selection.</p>
              <button
                onClick={handleClearAll}
                className="mt-4 underline text-black text-sm"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-20"
            >
              <AnimatePresence mode="popLayout">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Trigger Infinite Scroll */}
          {paging.page < paging.total_page && (
            <div
              ref={loadMoreRef}
              className="h-20 flex justify-center items-center w-full mt-10"
            >
              {isLoadMore ? (
                <div className="flex items-center gap-2 text-stone-500">
                  <Loader2 className="animate-spin" />{" "}
                  <span className="text-xs uppercase tracking-widest">
                    Loading more...
                  </span>
                </div>
              ) : (
                <div className="h-1" />
              )}
            </div>
          )}

          {paging.page >= paging.total_page && items.length > 0 && (
            <div className="py-10 text-center text-xs text-stone-400 uppercase tracking-widest">
              You've reached the end
            </div>
          )}
        </main>
      </div>

      <MobileFilter
        categories={categories}
        totalResults={paging.total || items.length}
        activeCategoryId={filters.category_id}
        activeSort={filters.sort}
        priceRange={{ min: filters.min_price, max: filters.max_price }}
        onCategoryChange={(id) =>
          setFilters((prev) => ({ ...prev, category_id: id, page: 1 }))
        }
        onSortChange={(val) =>
          setFilters((prev) => ({ ...prev, sort: val, page: 1 }))
        }
        onPriceChange={(min, max) =>
          setFilters((prev) => ({
            ...prev,
            min_price: min,
            max_price: max,
            page: 1,
          }))
        }
        onClear={handleClearAll}
      />
    </div>
  );
}
