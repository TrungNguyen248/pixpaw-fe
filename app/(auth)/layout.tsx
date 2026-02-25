import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F9F9F9]">
      {/* Auth Header - Chỉ có Logo */}
      <header className="fixed top-0 left-0 w-full  backdrop-blur-md z-50 ">
        <div className="container mx-auto px-6 h-20 flex items-center justify-center">
          <Link
            href="/"
            className="text-2xl md:text-3xl font-black tracking-[-0.05em] transition-colors duration-500 text-black"
          >
            PIXPAW
          </Link>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
