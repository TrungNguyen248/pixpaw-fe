import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-400 py-20 px-6">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2">
          <h2 className="text-white text-3xl font-black mb-6">
            CANVAS STUDIO.
          </h2>
          <p className="max-w-sm leading-relaxed">
            Chúng tôi cung cấp giải pháp túi vải canvas bền vững, kết hợp giữa
            nghệ thuật in ấn và sự sáng tạo cá nhân.
          </p>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Hỗ trợ</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="#">Hướng dẫn thiết kế</Link>
            </li>
            <li>
              <Link href="#">Chính sách đổi trả</Link>
            </li>
            <li>
              <Link href="#">Vận chuyển</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Kết nối</h4>
          <div className="flex gap-4">
            <span className="hover:text-white cursor-pointer">Facebook</span>
            <span className="hover:text-white cursor-pointer">Instagram</span>
            <span className="hover:text-white cursor-pointer">TikTok</span>
          </div>
        </div>
      </div>
      <div className="container mx-auto mt-20 pt-8 border-t border-stone-800 text-center text-xs">
        © 2026 CANVAS STUDIO. Crafted with passion.
      </div>
    </footer>
  );
}
