import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  // Gate every hover: utility behind (hover: hover) and (pointer: fine) so touch
  // taps don't trigger sticky hover states (Emil: touch-device hover false positives).
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      // Strong custom easings — the built-in CSS curves lack punch.
      transitionTimingFunction: {
        "out-strong": "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out-strong": "cubic-bezier(0.77, 0, 0.175, 1)",
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
      },
      colors: {
        // Deep cinematic "ink" world — page, surfaces, borders, text.
        ink: {
          950: "#050509",
          900: "#0a0a12",
          850: "#0d0d17",
          800: "#12121e",
          700: "#1a1a2b",
          600: "#262638",
          500: "#3a3a50",
          400: "#565670",
          300: "#8a8aa6",
          200: "#b6b6cb",
          100: "#d8d8e6",
          50: "#ececf4",
        },
        // Primary interactive accent — electric indigo/blue.
        brand: {
          50: "#eef1ff",
          100: "#e0e6ff",
          200: "#c6d1ff",
          300: "#a3b3ff",
          400: "#7d90ff",
          500: "#5b6fff",
          600: "#4654f5",
          700: "#3a43da",
          800: "#3138ad",
          900: "#2c3389",
          950: "#191c52",
        },
        // Luminous lime pop — used sparingly for numerals, marks, emphasis.
        volt: {
          50: "#f7fde4",
          100: "#ecfbc2",
          200: "#dcf78b",
          300: "#cdf250",
          400: "#bce72f",
          500: "#9ecb1c",
          600: "#7aa314",
          700: "#5c7b15",
          800: "#4a6118",
          900: "#3e521a",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "ui-sans-serif", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.045em",
        ultra: "0.32em",
      },
      maxWidth: {
        "8xl": "88rem",
        "9xl": "96rem",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { transform: "scale(0.96)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        aurora: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "grid-pan": {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "40px 40px" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s cubic-bezier(0.22,1,0.36,1) both",
        pop: "pop 0.18s ease-out",
        marquee: "marquee var(--marquee-duration,40s) linear infinite",
        "marquee-reverse": "marquee-reverse var(--marquee-duration,40s) linear infinite",
        float: "float 7s ease-in-out infinite",
        aurora: "aurora 18s ease-in-out infinite",
        "grid-pan": "grid-pan 6s linear infinite",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
