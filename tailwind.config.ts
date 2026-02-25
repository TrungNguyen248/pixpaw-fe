import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        serif: ["var(--font-serif)", "serif"],
      },
      colors: {
        luxury: {
          black: "#111111",
          gold: "#D4AF37", // Dùng cho các nút CTA đặc biệt
          stone: "#E6E6E6",
        },
      },
    },
  },
  plugins: [],
};
export default config;
