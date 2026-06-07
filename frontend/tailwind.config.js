import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // CatchUp brand colors
        brand: {
          50: "#ecfeff",
          100: "#cffafe",
          200: "#a5f3fc",
          300: "#67e8f9",
          400: "#22d3ee",
          500: "#06b6d4",
          600: "#0891b2",
          700: "#0e7490",
          800: "#155e75",
          900: "#164e63",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      animation: {
        border: "border 4s linear infinite",
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-up": "slideUp 0.25s ease-out",
        "slide-in-right": "slideInRight 0.25s ease-out",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "bounce-sm": "bounceSm 1s ease-in-out infinite",
        "typing-dot": "typingDot 1.4s ease-in-out infinite",
      },
      keyframes: {
        border: { to: { "--border-angle": "360deg" } },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        slideInRight: {
          "0%": { transform: "translateX(20px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        bounceSm: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-3px)" },
        },
        typingDot: {
          "0%, 60%, 100%": { transform: "translateY(0)", opacity: "0.4" },
          "30%": { transform: "translateY(-4px)", opacity: "1" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glow: "0 0 20px rgba(6,182,212,0.3)",
        "glow-lg": "0 0 40px rgba(6,182,212,0.2)",
        glass: "0 8px 32px rgba(0,0,0,0.3)",
        message: "0 2px 8px rgba(0,0,0,0.2)",
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        catchup_dark: {
          primary: "#06b6d4",
          "primary-content": "#ffffff",
          secondary: "#8b5cf6",
          accent: "#10b981",
          neutral: "#1e293b",
          "base-100": "#0f172a",
          "base-200": "#1e293b",
          "base-300": "#334155",
          "base-content": "#e2e8f0",
          info: "#3b82f6",
          success: "#10b981",
          warning: "#f59e0b",
          error: "#ef4444",
        },
        catchup_light: {
          primary: "#0891b2",
          "primary-content": "#ffffff",
          secondary: "#7c3aed",
          accent: "#059669",
          neutral: "#f1f5f9",
          "base-100": "#ffffff",
          "base-200": "#f8fafc",
          "base-300": "#e2e8f0",
          "base-content": "#0f172a",
          info: "#2563eb",
          success: "#059669",
          warning: "#d97706",
          error: "#dc2626",
        },
      },
    ],
    darkTheme: "catchup_dark",
    base: true,
    styled: true,
    utils: true,
    logs: false,
  },
};
