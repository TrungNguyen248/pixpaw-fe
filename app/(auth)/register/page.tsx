"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { registerUser } from "@/store/features/authSlice";
import { Loader2, ArrowRight, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import { useToast } from "@/hooks/useToast";

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.auth);

  const toast = useToast();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "", // Thêm trường confirm nếu cần
  });

  // 2 State riêng biệt cho 2 ô mật khẩu
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirm_password) {
      toast.error("Passwords do not match!");
      return;
    }
    try {
      const res = await dispatch(
        registerUser({
          full_name: formData.full_name,
          email: formData.email,
          password: formData.password,
        }),
      ).unwrap();

      toast.success("Successfully registered! Please login.");
      router.push("/login");
    } catch (error: any) {
      toast.error(error || "Registration failed");
    }
  };

  const inputStyle =
    "w-full border-b border-stone-300 py-4 text-sm text-black placeholder:text-stone-400 focus:outline-none focus:border-black transition-colors bg-transparent font-light pr-10";
  const labelStyle =
    "block text-[10px] font-bold uppercase tracking-[0.2em] text-[#999] mb-1";

  return (
    <div className="min-h-screen flex bg-[#FAFAFA]">
      {/* Left Side (Image) */}
      <div className="hidden lg:block w-1/2 relative overflow-hidden bg-stone-200">
        <img
          src="https://images.unsplash.com/photo-1537832816519-689ad163238b?q=80&w=2059&auto=format&fit=crop"
          alt="Luxury register vibe"
          className="object-cover grayscale contrast-110"
        />
        <div className="absolute inset-0 bg-black/10" />
      </div>

      {/* Right Side (Form) */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 md:px-24 lg:px-32 py-20 bg-white">
        <div className="mb-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-stone-500 mb-4">
            Become a Member
          </p>
          <h1 className="text-5xl font-serif text-[#111]">Register.</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10 max-w-md">
          {/* Full Name */}
          <div>
            <label className={labelStyle}>Full Name</label>
            <input
              type="text"
              required
              className={inputStyle}
              placeholder="John Doe"
              value={formData.full_name}
              onChange={(e) =>
                setFormData({ ...formData, full_name: e.target.value })
              }
            />
          </div>

          {/* Email */}
          <div>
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

          {/* Password */}
          <div className="relative">
            <label className={labelStyle}>Password</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                className={inputStyle}
                placeholder="Min 8 characters"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-stone-400 hover:text-black transition-colors p-2"
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <label className={labelStyle}>Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirmPass ? "text" : "password"}
                required
                className={inputStyle}
                placeholder="Re-enter password"
                value={formData.confirm_password}
                onChange={(e) =>
                  setFormData({ ...formData, confirm_password: e.target.value })
                }
              />
              <button
                type="button"
                onClick={() => setShowConfirmPass(!showConfirmPass)}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-stone-400 hover:text-black transition-colors p-2"
              >
                {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="text-[11px] text-stone-500 font-light leading-relaxed">
            By creating an account, you agree to our Terms of Service and
            Privacy Policy.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group w-full bg-[#111] text-white h-14 text-xs font-bold uppercase tracking-[0.25em] hover:bg-stone-800 transition-all flex justify-between items-center px-6 disabled:opacity-70 mt-8"
          >
            <span>{loading ? "Creating Account..." : "Create Account"}</span>
            {loading ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : (
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            )}
          </button>
        </form>

        <div className="mt-16 max-w-md border-t border-stone-100 pt-8">
          <p className="text-xs text-stone-500 font-light">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-black ml-2 uppercase tracking-wider hover:underline underline-offset-4"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
