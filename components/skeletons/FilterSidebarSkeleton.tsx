export default function FilterSidebarSkeleton() {
  return (
    <aside className="hidden md:block w-64 h-[calc(100vh-100px)] sticky top-24 pr-8 animate-pulse">
      <div className="space-y-10">
        {/* Search Input Skeleton */}
        <div>
          <div className="h-3 bg-gray-200 rounded w-16 mb-4"></div>
          <div className="h-9 bg-gray-200 rounded-sm w-full"></div>
        </div>

        {/* Categories Skeleton */}
        <div>
          <div className="h-3 bg-gray-200 rounded w-24 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 bg-gray-200 rounded w-3/4"></div>
            ))}
          </div>
        </div>

        {/* Colors Skeleton */}
        <div>
          <div className="h-3 bg-gray-200 rounded w-16 mb-6"></div>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-6 h-6 rounded-full bg-gray-200"></div>
            ))}
          </div>
        </div>

        {/* Price Skeleton */}
        <div>
          <div className="h-3 bg-gray-200 rounded w-16 mb-6"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    </aside>
  );
}
