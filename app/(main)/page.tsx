"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";

export default function HomePage() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: containerRef });

  // Hiệu ứng Parallax cho text
  const yText = useTransform(scrollYProgress, [0, 1], [0, 200]);

  return (
    <main ref={containerRef} className="bg-luxury-black text-white">
      {/* --- SECTION 1: CINEMATIC INTRO --- */}
      <section className="relative h-screen w-full overflow-hidden">
        <div className="absolute inset-0 bg-black/20 z-10" />{" "}
        {/* Overlay làm tối video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          {/* Bạn hãy thay bằng video vải canvas đang bay hoặc xưởng may */}
          {/* <source src="/video/cover.mp4" type="video/mp4" /> */}
        </video>
        <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-4">
          <motion.div style={{ y: yText }}>
            <p className="text-xs md:text-sm font-serif italic tracking-wider mb-6 opacity-90">
              Est. 2026 — Vietnam
            </p>
            <h1 className="text-[14vw] leading-[0.8] font-black tracking-tighter mix-blend-overlay">
              PIX PAW
            </h1>
            <div className="mt-12">
              <Link
                href="/collections"
                className="px-8 py-3 border border-white/30 hover:bg-white hover:text-black transition-all duration-500 text-xs font-bold uppercase tracking-[0.2em]"
              >
                Khám phá BST
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* --- SECTION 2: EDITORIAL STORY (SCROLLYTELLING) --- */}
      <section className="relative py-32 bg-stone-50 text-stone-900">
        <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          <div>
            <h2 className="text-5xl md:text-7xl font-light tracking-tight mb-8">
              Định nghĩa lại <br />
              <span className="font-serif italic text-stone-500">
                sự tối giản.
              </span>
            </h2>
            <p className="text-sm md:text-base leading-relaxed text-stone-600 max-w-md font-light">
              Chúng tôi tin rằng một chiếc túi không chỉ để đựng đồ. Nó là tuyên
              ngôn của lối sống bền vững và gu thẩm mỹ tinh tế. Sợi cotton
              organic, dệt thủ công, và hoàn thiện bởi chính bạn.
            </p>
          </div>

          {/* Image Parallax */}
          <div className="relative h-[600px] overflow-hidden">
            <motion.img
              initial={{ scale: 1.2 }}
              whileInView={{ scale: 1 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              src="https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* --- SECTION 3: 3D SCROLLING PREP (THE HOOK) --- */}
      {/* Đây là section cao 200vh để user cuộn, trong khi nội dung 3D đứng yên (Sticky) */}
      <section className="relative h-[200vh] bg-[#EAEAEA]">
        <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden">
          {/* Background Text chạy ngang */}
          <motion.h3
            style={{
              x: useTransform(scrollYProgress, [0, 1], ["100%", "-100%"]),
            }}
            className="absolute text-[20vw] font-black text-white/50 whitespace-nowrap select-none"
          >
            BESPOKE DESIGN — BESPOKE DESIGN
          </motion.h3>

          {/* 3D CONTAINER: Sau này chèn Canvas R3F vào đây */}
          <div className="relative z-10 w-[400px] h-[500px] border border-stone-400/30 backdrop-blur-sm flex flex-col items-center justify-center text-stone-900">
            <span className="font-serif italic text-2xl mb-4">
              The 3D Experience
            </span>
            <p className="text-xs uppercase tracking-widest opacity-60 text-center px-10">
              Cuộn xuống để xem túi được may từ từng lớp vải (Placeholder for
              R3F)
            </p>
            {/* Nút giả lập 3D interaction */}
            <div className="mt-8 w-16 h-16 rounded-full border border-stone-900 flex items-center justify-center animate-spin-slow">
              <span className="text-[10px] font-bold">360°</span>
            </div>
          </div>
        </div>
      </section>

      {/* --- SECTION 4: NAVIGATION DUALITY --- */}
      <section className="grid grid-cols-1 md:grid-cols-2 h-screen">
        <Link
          href="/collections"
          className="group relative block overflow-hidden bg-stone-200"
        >
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1544816155-12df9643f363?q=80')] bg-cover bg-center grayscale group-hover:grayscale-0 transition-all duration-700 transform group-hover:scale-105" />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
          <div className="absolute bottom-10 left-10 text-white">
            <h3 className="text-4xl font-light italic font-serif">
              Ready to Wear
            </h3>
            <p className="text-xs font-bold uppercase tracking-widest mt-2 underline decoration-1 underline-offset-4">
              Mua ngay
            </p>
          </div>
        </Link>

        <Link
          href="/customize"
          className="group relative block overflow-hidden bg-stone-800"
        >
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1620799140408-ed5341cd2431?q=80')] bg-cover bg-center opacity-60 group-hover:opacity-100 transition-opacity duration-700 transform group-hover:scale-105" />
          <div className="absolute bottom-10 left-10 text-white">
            <h3 className="text-4xl font-light italic font-serif">
              Custom Studio
            </h3>
            <p className="text-xs font-bold uppercase tracking-widest mt-2 underline decoration-1 underline-offset-4">
              Thiết kế riêng
            </p>
          </div>
        </Link>
      </section>
    </main>
  );
}
