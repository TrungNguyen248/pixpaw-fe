import Link from "next/link";
import { Check } from "lucide-react";

export default function OrderSuccessPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mb-8 border border-stone-100">
        <Check size={40} className="text-[#111]" />
      </div>

      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#999] mb-4">
        Payment Successful
      </p>

      <h1 className="text-4xl md:text-5xl font-serif italic text-[#111] mb-6">
        Thank you for your order!
      </h1>

      <p className="text-stone-500 max-w-md mb-10 font-light leading-relaxed">
        We have received your order and are processing it. You will receive an
        email confirmation shortly.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          href="/orders"
          className="px-8 py-4 border border-stone-200 text-xs font-bold uppercase tracking-[0.2em] hover:bg-stone-50 transition-colors"
        >
          View Order
        </Link>
        <Link
          href="/"
          className="px-8 py-4 bg-[#111] text-white text-xs font-bold uppercase tracking-[0.2em] hover:bg-black/90 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
