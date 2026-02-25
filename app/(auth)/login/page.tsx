"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { loginUser } from "@/store/features/authSlice";
import { Loader2, ArrowRight, Eye, EyeOff } from "lucide-react"; // Import icon Eye
import Image from "next/image";
import { useToast } from "@/hooks/useToast";
import { initCart } from "@/store/features/cartSlice";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const toast = useToast();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // State quản lý ẩn hiện password
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Gọi API và dùng unwrap()
      // Nếu thành công: Trả về payload
      // Nếu thất bại: Tự động NÉM LỖI (Throw Error) để nhảy xuống catch
      const res = await dispatch(loginUser(formData)).unwrap();

      dispatch(initCart());
      // 2. Xử lý Thành công (Chỉ chạy khi không có lỗi)
      toast.success("WELCOME BACK");
      router.push("/"); // Chuyển trang (Client-side navigation)
    } catch (error: any) {
      // 3. Xử lý Thất bại
      // Biến 'error' ở đây chính là message bạn gửi trong rejectWithValue("Sai mật khẩu...")
      toast.error(error || "Login Failed");
    }
  };

  // Styles
  const inputStyle =
    "w-full border-b border-stone-300 py-4 text-sm text-black placeholder:text-stone-400 focus:outline-none focus:border-black transition-colors bg-transparent font-light pr-10";
  const labelStyle =
    "block text-[10px] font-bold uppercase tracking-[0.2em] text-[#999] mb-1";

  return (
    <div className="min-h-screen flex bg-[#FAFAFA]">
      {/* Left Side (Image) - Giữ nguyên */}
      <div className="hidden lg:block w-1/2 relative overflow-hidden bg-stone-200">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop"
          alt="Luxury vibe"
          className="object-cover grayscale contrast-110"
        />
        <div className="absolute inset-0 bg-black/10" />
      </div>

      {/* Right Side (Form) */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 md:px-24 lg:px-32 py-20 bg-white">
        <div className="mb-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-stone-500 mb-4">
            Welcome Back
          </p>
          <h1 className="text-5xl font-serif text-[#111]">Login.</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10 max-w-md">
          {/* Email Input */}
          <div className="group">
            <label className={labelStyle}>Email Address</label>
            <input
              type="email"
              required
              className={inputStyle}
              placeholder="john@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>

          {/* Password Input (Có nút ẩn hiện) */}
          <div className="group relative">
            <div className="flex justify-between items-center mb-1">
              <label className={labelStyle}>Password</label>
              <Link
                href="/forgot-password"
                className="text-[10px] uppercase tracking-wider text-stone-400 hover:text-black transition-colors"
              >
                Forgot?
              </Link>
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"} // Toggle type
                required
                className={inputStyle}
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />

              {/* Nút bấm con mắt */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-stone-400 hover:text-black transition-colors p-2"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group w-full bg-[#111] text-white h-14 text-xs font-bold uppercase tracking-[0.25em] hover:bg-stone-800 transition-all flex justify-between items-center px-6 disabled:opacity-70 mt-8"
          >
            <span>{loading ? "Signing In..." : "Sign In"}</span>
            {loading ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : (
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            )}
          </button>
        </form>

        <div className="mt-16 max-w-md border-t border-stone-100 pt-8">
          <p className="text-xs text-stone-500 font-light">
            Not a member yet?{" "}
            <Link
              href="/register"
              className="font-bold text-black ml-2 uppercase tracking-wider hover:underline underline-offset-4"
            >
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
