"use client";
import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

export default function Navbar() {
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="text-2xl font-black tracking-tighter">
          CANVAS.
        </Link>
        <div className="flex gap-8 items-center font-medium">
          <Link href="/">Cửa hàng</Link>
          <Link
            href="/cart"
            className="relative bg-black text-white px-4 py-2 rounded-full text-sm"
          >
            Giỏ hàng ({totalItems})
          </Link>
        </div>
      </div>
    </nav>
  );
}
