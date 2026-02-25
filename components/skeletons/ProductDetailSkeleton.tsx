export default function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-white pt-28 pb-20 animate-pulse">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* --- LEFT: GALLERY SKELETON --- */}
          <div className="lg:col-span-7 space-y-4">
            {/* Ảnh chính lớn (Tỷ lệ 3:4 giống ảnh thật) */}
            <div className="aspect-[3/4] w-full bg-gray-200 rounded-sm"></div>

            {/* Thumbnails nhỏ bên dưới */}
            <div className="flex gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-20 h-24 bg-gray-200 rounded-sm"></div>
              ))}
            </div>
          </div>

          {/* --- RIGHT: INFO SKELETON --- */}
          <div className="lg:col-span-5 space-y-8 sticky top-32 h-fit">
            {/* Header: Tên & Giá */}
            <div className="border-b border-gray-100 pb-8">
              {/* Tên sản phẩm (Dài và to) */}
              <div className="h-10 bg-gray-200 rounded w-3/4 mb-4"></div>

              <div className="flex justify-between items-center">
                {/* Giá tiền */}
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                {/* Badge Stock */}
                <div className="h-6 bg-gray-200 rounded-full w-20"></div>
              </div>
            </div>

            {/* Mô tả (3 dòng) */}
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>

            {/* Selectors (Màu sắc) */}
            <div>
              <div className="h-3 bg-gray-200 rounded w-16 mb-3"></div>
              <div className="flex gap-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full bg-gray-200"
                  ></div>
                ))}
              </div>
            </div>

            {/* Nút Add to Cart */}
            <div className="pt-8 space-y-4">
              <div className="h-14 w-full bg-gray-200 rounded-sm"></div>

              {/* Info phụ (Free shipping...) */}
              <div className="flex justify-center gap-4">
                <div className="h-3 bg-gray-200 rounded w-24"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </div>
            </div>

            {/* Accordion */}
            <div className="border-t border-gray-100 mt-10">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="py-4 border-b border-gray-100 flex justify-between"
                >
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-4"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
