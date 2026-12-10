import type { Config } from "tailwindcss";

// CAST design tokens (from castph.com, Dec 2026):
// paper #FBFBFB, ink #0F172A, emerald accent #01C38E, deep pine #0A1F14.
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#edfbf4",
          100: "#d3f5e3",
          200: "#a9eacb",
          300: "#72d9ae",
          400: "#3cc489",
          500: "#01c38e",
          600: "#00956f",
          700: "#07775b",
          800: "#0b5d49",
          900: "#093c2e",
          950: "#0a1f14",
        },
        paper: "#fbfbfb",
        ink: "#0f172a",
      },
      fontFamily: {
        sans: ["var(--font-grotesk)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      animation: {
        "fade-up": "fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
