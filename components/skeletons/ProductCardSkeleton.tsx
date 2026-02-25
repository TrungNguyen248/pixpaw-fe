export default function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Ảnh sản phẩm (Giữ tỷ lệ 3/4 giống thật) */}
      <div className="aspect-[3/4] bg-gray-200 w-full relative rounded-sm"></div>

      {/* Thông tin bên dưới */}
      <div className="mt-5 space-y-2">
        {/* Tên sản phẩm */}
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>

        <div className="flex justify-between items-center pt-1">
          {/* Category */}
          <div className="h-3 bg-gray-200 rounded w-1/3"></div>
          {/* Giá tiền */}
          <div className="h-3 bg-gray-200 rounded w-1/4"></div>
        </div>
      </div>
    </div>
  );
}
