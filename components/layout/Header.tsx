"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store/store";
import { motion, AnimatePresence } from "framer-motion";
import { logout } from "@/store/features/authSlice";
import { LogOut, UserIcon, ShoppingBag, ChevronRight } from "lucide-react";
import { initCart, toggleCart } from "@/store/features/cartSlice";

export default function Header() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth,
  );
  const { totalItems } = useSelector((state: RootState) => state.cart);

  // --- STATE QUẢN LÝ UI ---
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // [NEW] State để ẩn/hiện Header trên Mobile Customize
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const isCustomizePage = pathname === "/customize";

  // --- LOGIC 1: CLICK OUTSIDE ---
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // --- LOGIC 2: MOBILE MENU LOCK SCROLL ---
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [isMobileMenuOpen]);

  // --- LOGIC 3: SCROLL HANDLER ---
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 40);

      if (isCustomizePage && window.innerWidth < 768) {
        if (currentScrollY > 50 && currentScrollY > lastScrollY.current) {
          setIsVisible(false);
        } else {
          setIsVisible(true);
        }
        lastScrollY.current = currentScrollY;
      } else {
        setIsVisible(true);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isCustomizePage]);

  // --- ACTIONS ---
  const handleLogout = () => {
    dispatch(logout());
    dispatch(initCart());
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false); // Đóng cả mobile menu nếu đang mở
    window.location.href = "/login";
  };

  const toggleProfileMenu = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  // --- STYLES ---
  const isTransparent = isHomePage && !isScrolled && !isMobileMenuOpen;

  const headerClasses = `fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out 
    ${isVisible ? "translate-y-0" : "-translate-y-full"} 
    ${
      isTransparent
        ? "bg-transparent py-6 text-white"
        : "bg-white/95 backdrop-blur-md py-4 text-black shadow-sm"
    }`;

  const logoColorClass = isTransparent ? "text-white" : "text-black";

  // Danh sách menu cơ bản
  const navLinks = [
    { name: "Collections", href: "/collections" },
    { name: "Design Owner", href: "/customize" },
    { name: "Our Story", href: "/story" },
  ];

  return (
    <>
      <header className={headerClasses}>
        <div className="container mx-auto px-6 md:px-12 h-full">
          <div className="grid grid-cols-3 items-center h-full">
            {/* === LEFT: MENU ICON & NAV === */}
            <div className="flex justify-start">
              <nav className="hidden md:flex gap-8 text-[11px] font-bold uppercase tracking-[0.2em]">
                <Link
                  href="/collections"
                  className="hover:opacity-60 transition-opacity"
                >
                  Collections
                </Link>
                <Link
                  href="/story"
                  className="hover:opacity-60 transition-opacity"
                >
                  ABOUT PixPaw
                </Link>
              </nav>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 -ml-2 focus:outline-none"
              >
                <div className="w-6 h-5 flex flex-col justify-between">
                  <span
                    className={`h-[2px] w-full bg-current transform transition-transform duration-300 ${isMobileMenuOpen ? "rotate-45 translate-y-2.5" : ""}`}
                  />
                  <span
                    className={`h-[2px] w-full bg-current transition-opacity duration-300 ${isMobileMenuOpen ? "opacity-0" : "opacity-100"}`}
                  />
                  <span
                    className={`h-[2px] w-full bg-current transform transition-transform duration-300 ${isMobileMenuOpen ? "-rotate-45 -translate-y-2" : ""}`}
                  />
                </div>
              </button>
            </div>

            {/* === CENTER: LOGO === */}
            <div className="flex justify-center">
              <Link
                href="/"
                className={`text-2xl md:text-3xl font-black tracking-[-0.05em] transition-colors duration-500 ${logoColorClass}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                PIXPAW
              </Link>
            </div>

            {/* === RIGHT: CART & USER === */}
            <div className="flex justify-end items-center gap-6 text-[11px] font-bold uppercase tracking-[0.2em]">
              <Link
                href="/customize"
                className="hidden md:block hover:opacity-60 transition-opacity"
              >
                DESIGN OWNER
              </Link>

              <button
                id="cart-btn"
                onClick={() => dispatch(toggleCart())}
                className="relative p-1 hover:opacity-60 transition-opacity"
              >
                BAG (
                {(totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#111] text-white text-[9px] font-bold flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )) ||
                  0}
                )
              </button>

              {isAuthenticated ? (
                <div className="relative" ref={profileMenuRef}>
                  <button
                    onClick={toggleProfileMenu}
                    className="flex items-center gap-2 text-sm font-bold uppercase hover:opacity-70 transition-opacity"
                  >
                    <UserIcon size={20} />
                    <span className="hidden md:inline">
                      {user?.full_name?.split(" ")[0]}
                    </span>
                  </button>

                  {/* DROPDOWN MENU 
                    - Thêm text-stone-800 để ép màu chữ đen dù header đang transparent
                    - Thêm ring-1 ring-black/5 để tạo viền mờ sang trọng
                  */}
                  <div
                    className={`absolute right-0 top-full pt-4 w-52 transition-all duration-200 ease-out transform origin-top-right
                      ${
                        isProfileOpen
                          ? "opacity-100 visible translate-y-0"
                          : "opacity-0 invisible -translate-y-2 pointer-events-none"
                      }
                    `}
                  >
                    <div className="bg-white text-stone-800 shadow-2xl ring-1 ring-black/5 flex flex-col py-2 rounded-sm">
                      {/* Mũi tên nhỏ trỏ lên (Optional) */}
                      <div className="absolute -top-1 right-3 w-3 h-3 bg-white rotate-45 border-l border-t border-black/5"></div>

                      <div className="px-5 py-3 border-b border-stone-100 bg-stone-50/50">
                        <p className="text-[10px] text-stone-400 font-normal normal-case tracking-normal">
                          Signed in as
                        </p>
                        <p className="text-xs font-bold truncate">
                          {user?.full_name}
                        </p>
                      </div>

                      <Link
                        href="/profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="group px-5 py-3 text-xs font-medium hover:bg-stone-50 transition-colors flex items-center justify-between"
                      >
                        My Profile
                        <ChevronRight
                          size={14}
                          className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-stone-400"
                        />
                      </Link>
                      <Link
                        href="/orders"
                        onClick={() => setIsProfileOpen(false)}
                        className="group px-5 py-3 text-xs font-medium hover:bg-stone-50 transition-colors flex items-center justify-between"
                      >
                        My Orders
                        <ChevronRight
                          size={14}
                          className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-stone-400"
                        />
                      </Link>

                      <div className="h-[1px] bg-stone-100 mx-2 my-1"></div>

                      <button
                        onClick={handleLogout}
                        className="px-5 py-3 text-xs font-bold hover:bg-red-50 text-red-500 text-left flex items-center gap-2 transition-colors w-full"
                      >
                        <LogOut size={14} /> Logout
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="hidden md:block hover:opacity-60 transition-opacity"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* === MOBILE MENU OVERLAY === */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed inset-0 z-40 bg-white pt-24 px-6 md:hidden flex flex-col text-black" // Force text-black ở đây
          >
            <nav className="flex flex-col gap-6 mt-6">
              {/* 1. Các Link cơ bản */}
              {navLinks.map((item, index) => (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-4xl font-light tracking-tight hover:italic transition-all text-black block"
                  >
                    {item.name}
                  </Link>
                </motion.div>
              ))}

              {/* 2. Logic Login/Logout cho Mobile */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-4 border-t border-stone-100 pt-6"
              >
                {isAuthenticated ? (
                  <div className="flex flex-col gap-4">
                    <Link
                      href="/profile"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-2xl font-medium flex items-center gap-3 text-stone-800"
                    >
                      <UserIcon size={24} /> My Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="text-2xl font-medium text-red-500 text-left flex items-center gap-3"
                    >
                      <LogOut size={24} /> Logout
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-4xl font-light tracking-tight hover:italic transition-all text-black block"
                  >
                    Login
                  </Link>
                )}
              </motion.div>
            </nav>

            <div className="mt-auto pb-10 pt-8">
              <div className="flex gap-4 text-xs font-bold uppercase tracking-widest text-stone-400">
                <span>Instagram</span>
                <span>Facebook</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
