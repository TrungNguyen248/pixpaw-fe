"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({
  images,
  productName,
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [direction, setDirection] = useState(0);

  // Logic chuyển ảnh (giữ nguyên)
  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    let nextIndex = selectedIndex + newDirection;
    if (nextIndex < 0) nextIndex = images.length - 1;
    if (nextIndex >= images.length) nextIndex = 0;
    setSelectedIndex(nextIndex);
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  return (
    <>
      {/* FIX 1: Bỏ 'sticky top-24' trên mobile (chỉ dùng md:sticky).
         FIX 2: Thêm 'relative' để đảm bảo context hiển thị đúng.
      */}
      <div className="flex flex-col-reverse md:flex-row gap-4 relative md:sticky md:top-24 z-10">
        {/* Thumbnails List */}
        <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible hide-scrollbar py-2 md:py-0">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`relative w-16 h-20 md:w-20 md:h-24 flex-shrink-0 overflow-hidden border transition-all duration-300 ${
                selectedIndex === idx
                  ? "border-black opacity-100 ring-1 ring-black ring-offset-1"
                  : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={img}
                alt="thumbnail"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>

        {/* Main Image Container
           FIX 3: Thay 'flex-1' bằng 'w-full md:flex-1'.
           FIX 4: Đặt chiều cao rõ ràng cho mobile 'h-[450px]' hoặc 'aspect-[4/5]'.
        */}
        <div
          className="w-full md:flex-1 relative bg-[#F5F5F0] cursor-zoom-in group overflow-hidden aspect-[4/5] md:aspect-auto md:h-[700px]"
          onClick={() => setIsLightboxOpen(true)}
        >
          <AnimatePresence mode="sync">
            <motion.img
              key={selectedIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              src={images[selectedIndex]}
              alt={productName}
              className="w-full h-full object-cover absolute inset-0"
            />
          </AnimatePresence>

          {/* Overlay & Zoom Icon */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />

          {/* Mobile: Luôn hiện icon zoom nhỏ ở góc để user biết bấm được */}
          <div className="absolute bottom-4 right-4 bg-white/50 md:bg-white/50 p-3 rounded-full md:opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm shadow-sm text-black">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M15 3h6v6" />
              <path d="M9 21H3v-6" />
              <path d="M21 3l-7 7" />
              <path d="M3 21l7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* LIGHTBOX (Giữ nguyên code Lightbox cũ) */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-white/98 backdrop-blur-xl flex items-center justify-center p-0 md:p-10 overflow-hidden"
          >
            <button
              className="absolute top-6 right-6 p-4 hover:bg-stone-100 rounded-full transition-colors z-50 bg-white/50 backdrop-blur"
              onClick={() => setIsLightboxOpen(false)}
            >
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000"
                strokeWidth="1"
              >
                <line x1="18" x2="6" y1="6" y2="18" />
                <line x1="6" x2="18" y1="6" y2="18" />
              </svg>
            </button>

            <div className="relative w-full h-full flex items-center justify-center bg-stone-50">
              <AnimatePresence initial={false} custom={direction}>
                <motion.img
                  key={selectedIndex}
                  custom={direction}
                  src={images[selectedIndex]}
                  className="absolute w-full h-full object-contain cursor-grab active:cursor-grabbing max-w-[95vw] max-h-[85vh]"
                  variants={{
                    enter: (direction: number) => ({
                      x: direction > 0 ? 500 : -500,
                      opacity: 0,
                    }),
                    center: { zIndex: 1, x: 0, opacity: 1 },
                    exit: (direction: number) => ({
                      zIndex: 0,
                      x: direction < 0 ? 500 : -500,
                      opacity: 0,
                    }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 300, damping: 30 },
                    opacity: { duration: 0.2 },
                  }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={1}
                  onDragEnd={(e, { offset, velocity }) => {
                    const swipe = swipePower(offset.x, velocity.x);
                    if (swipe < -swipeConfidenceThreshold) paginate(1);
                    else if (swipe > swipeConfidenceThreshold) paginate(-1);
                  }}
                />
              </AnimatePresence>
            </div>

            {/* Dots Navigation cho Lightbox */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-50">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedIndex(idx)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 shadow-sm ${idx === selectedIndex ? "bg-black w-6" : "bg-stone-400/50 hover:bg-stone-600"}`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
