import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import CartDrawer from "@/components/cart/CartDrawer";
import { ConfirmProvider } from "@/context/ConfirmContext";
import { ToastProvider } from "@/context/ToastContext";

export const metadata: Metadata = {
  title: "PIXPAW - Luxury Canvas Bags",
  description: "Minimalist fashion for everyone",
};

// Font hiện đại, sạch sẽ
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
// Font có chân, sang trọng cho điểm nhấn
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-stone-50 text-stone-900 antialiased selection:bg-stone-900 selection:text-white">
        <Providers>
          <ToastProvider>
            <ConfirmProvider>
              {children}
              <CartDrawer />
            </ConfirmProvider>
          </ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
