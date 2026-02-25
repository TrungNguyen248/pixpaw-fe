import ProductCardSkeleton from "./ProductCardSkeleton";
import FilterSidebarSkeleton from "./FilterSidebarSkeleton";

export default function ShopPageSkeleton() {
  return (
    <div className="min-h-screen bg-white text-[#111]">
      <div className="h-20 md:h-24"></div>

      {/* Page Header Skeleton */}
      <div className="px-6 md:px-12 py-8 md:py-16 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-100 mb-10 animate-pulse">
        <div>
          <div className="h-3 bg-gray-200 rounded w-24 mb-4"></div>
          <div className="h-10 md:h-12 bg-gray-200 rounded w-64"></div>
        </div>
        <div className="h-4 bg-gray-200 rounded w-32"></div>
      </div>

      <div className="flex px-6 md:px-12 pb-32">
        {/* Sidebar Skeleton */}
        <FilterSidebarSkeleton />

        {/* Main Content Skeleton */}
        <main className="flex-1 w-full pl-0 md:pl-12">
          {/* Toolbar Skeleton */}
          <div className="hidden md:flex justify-end mb-8 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-32"></div>
          </div>

          {/* Product Grid Skeleton */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-20">
            {/* Render 8 ô loading */}
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
