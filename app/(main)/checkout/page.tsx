"use client";
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import { RootState, AppDispatch } from "@/store/store";
import { initCart } from "@/store/features/cartSlice";
import { orderService } from "@/services/order.service";
import { useToast } from "@/hooks/useToast";
import Image from "next/image";
import Link from "next/link";
import { Loader2, ChevronLeft, CreditCard, Truck } from "lucide-react";
import { CartItem } from "@/store/features/cartSlice"; // Import type
import { checkoutService } from "@/services/checkout.service";

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const toast = useToast();

  const { user, isAuthenticated } = useSelector(
    (state: RootState) => state.auth,
  );

  const { items: cartItems, selectedItems } = useSelector(
    (state: RootState) => state.cart,
  );
  // State cục bộ chứa danh sách sản phẩm checkout
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [checkoutTotal, setCheckoutTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    note: "",
    paymentMethod: "cod",
  });

  useEffect(() => {
    if (!sessionId) {
      router.push("/collections"); // Không có ID -> Về shop
      return;
    }

    const fetchSessionData = async () => {
      try {
        setLoading(true);
        // Gọi API GET session
        const res = await checkoutService.getSession(sessionId);
        // Response structure: { data: { items: [], total: 1000... } }
        const sessionData = res.data;

        if (!sessionData || !sessionData.items) {
          throw new Error("Empty session");
        }

        setCheckoutItems(sessionData.items);
        setCheckoutTotal(sessionData.total);
      } catch (error) {
        console.error("Session expired:", error);
        toast.error("Your checkout session has expired. Please try again.");
        router.push("/collections"); // Lỗi hoặc hết hạn -> Về giỏ hàng
      } finally {
        setLoading(false);
      }
    };

    fetchSessionData();
  }, [sessionId, router]);

  // 2. Auto-fill user info
  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData((prev) => ({
        ...prev,
        fullName: user.full_name || "",
        email: user.email || "",
        phone: user.phone || "",
      }));
    }
  }, [isAuthenticated, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Chuẩn bị payload items từ state cục bộ checkoutItems
      const orderItems = checkoutItems.map((item) => ({
        product_variant_id: item.variant_id, // Lấy ID chuẩn
        quantity: item.quantity,
        custom_design_data: null,
        custom_preview_image: "",
      }));

      const orderPayload = {
        shipping_name: formData.fullName,
        shipping_phone: formData.phone,
        shipping_address: `${formData.address}, ${formData.city}`,
        note: formData.note,
        payment_method: formData.paymentMethod,
        items: orderItems,
        guest_email: formData.email,
        voucher_code: "",
      };

      await orderService.createOrder(orderPayload);

      // Reset giỏ hàng chính (nếu mua từ giỏ hàng thì nên xóa các item đã mua)
      // (Logic phức tạp hơn nếu chỉ mua 1 phần, nhưng tạm thời reload lại cart từ server là ổn)
      if (!isAuthenticated) localStorage.removeItem("pixpaw_cart");
      dispatch(initCart());

      toast.success("ORDER PLACED SUCCESSFULLY");
      router.push("/checkout/success");
    } catch (error: any) {
      const msg = error.response?.data?.error || "Failed to place order";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);

  // UI Styles
  const inputStyle =
    "w-full border-b border-stone-200 py-3 text-sm focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-stone-400 font-light";
  const labelStyle =
    "block text-[10px] font-bold uppercase tracking-[0.2em] text-[#999] mb-1";
  const sectionTitle = "text-xl font-serif italic text-[#111] mb-6";

  if (checkoutItems.length === 0) return null; // Loading state

  return (
    <div className="min-h-screen bg-white">
      <div className="relative grid lg:grid-cols-12 min-h-[calc(100vh-80px)]">
        {/* LEFT FORM */}
        <div className="lg:col-span-7 p-6 md:p-12 lg:p-20 order-2 lg:order-1">
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-xs text-stone-500 hover:text-black mb-8 transition-colors"
          >
            <ChevronLeft size={14} /> Back to Collections
          </Link>

          <form onSubmit={handleSubmit} className="max-w-xl mx-auto lg:mx-0">
            {/* Contact Info */}
            <div className="mb-12">
              <h2 className={sectionTitle}>Contact Information</h2>
              <div className="space-y-6">
                <div>
                  <label className={labelStyle}>Email Address</label>
                  <input
                    type="email"
                    required
                    className={inputStyle}
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelStyle}>Phone Number</label>
                  <input
                    type="tel"
                    required
                    className={inputStyle}
                    placeholder="0912..."
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="mb-12">
              <h2 className={sectionTitle}>Shipping Address</h2>
              <div className="space-y-6">
                <div>
                  <label className={labelStyle}>Receiver Name</label>
                  <input
                    type="text"
                    required
                    className={inputStyle}
                    placeholder="Nguyen Van A"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelStyle}>Street Address</label>
                  <input
                    type="text"
                    required
                    className={inputStyle}
                    placeholder="123 Le Loi Street"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelStyle}>City / Province</label>
                  <input
                    type="text"
                    required
                    className={inputStyle}
                    placeholder="Ho Chi Minh City"
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelStyle}>Order Note (Optional)</label>
                  <input
                    type="text"
                    className={inputStyle}
                    placeholder="Note for shipper..."
                    value={formData.note}
                    onChange={(e) =>
                      setFormData({ ...formData, note: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="mb-12">
              <h2 className={sectionTitle}>Payment Method</h2>
              <div className="space-y-3">
                <label
                  className={`flex items-center gap-4 p-4 border cursor-pointer transition-all ${formData.paymentMethod === "cod" ? "border-black bg-stone-50" : "border-stone-200"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={formData.paymentMethod === "cod"}
                    onChange={() =>
                      setFormData({ ...formData, paymentMethod: "cod" })
                    }
                    className="accent-black w-4 h-4"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Truck size={16} />
                      <span className="text-sm font-bold uppercase tracking-wider">
                        Cash on Delivery
                      </span>
                    </div>
                  </div>
                </label>

                <label
                  className={`flex items-center gap-4 p-4 border cursor-pointer transition-all ${formData.paymentMethod === "banking" ? "border-black bg-stone-50" : "border-stone-200"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="banking"
                    checked={formData.paymentMethod === "banking"}
                    onChange={() =>
                      setFormData({ ...formData, paymentMethod: "banking" })
                    }
                    className="accent-black w-4 h-4"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CreditCard size={16} />
                      <span className="text-sm font-bold uppercase tracking-wider">
                        Bank Transfer
                      </span>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#111] text-white py-5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-black/90 transition-all disabled:opacity-70 flex justify-center items-center gap-2"
            >
              {loading && <Loader2 className="animate-spin w-4 h-4" />}
              Complete Order
            </button>
          </form>
        </div>

        {/* RIGHT SUMMARY - Dùng checkoutItems */}
        <div className="lg:col-span-5 bg-stone-50 p-6 md:p-12 lg:p-20 order-1 lg:order-2 border-l border-stone-100 sticky top-24 h-fit">
          <h2 className={sectionTitle}>Order Summary</h2>
          <div className="space-y-6 mb-8 overflow-y-auto custom-scrollbar pr-2 max-h-[50vh]">
            {checkoutItems.map((item: CartItem) => (
              <div key={item.variant_id} className="flex gap-4">
                {/* Hình ảnh */}
                <div className="w-16 h-20 bg-white relative shrink-0 border border-stone-200">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover" // Thêm w-full h-full để ảnh fill khung
                  />
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-black text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                    {item.quantity}
                  </span>
                </div>

                {/* Thông tin */}
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-[#111] line-clamp-2">
                    {item.name}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    {item.color} / {item.size}
                  </p>
                </div>

                {/* Giá */}
                <div className="text-sm font-medium">
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          {/* Phần Tổng tiền (Sẽ luôn nằm cố định bên dưới danh sách cuộn) */}
          <div className="border-t border-stone-200 pt-6 space-y-3">
            <div className="flex justify-between text-sm text-stone-600">
              <span>Subtotal</span>
              <span>{formatPrice(checkoutTotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-stone-600">
              <span>Shipping</span>
              <span>{formatPrice(30000)}</span>
            </div>
          </div>

          <div className="border-t border-stone-200 mt-6 pt-6">
            <div className="flex justify-between items-end">
              <span className="text-sm font-bold uppercase tracking-widest text-[#111]">
                Total
              </span>
              <span className="text-2xl font-serif font-bold text-[#111]">
                {formatPrice(checkoutTotal + 30000)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
