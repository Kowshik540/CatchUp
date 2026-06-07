import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // WhatsApp-inspired palette (dark)
        wa: {
          bg: "#111b21",        // main dark bg
          sidebar: "#111b21",   // sidebar bg
          panel: "#202c33",     // panel/header
          hover: "#2a3942",     // hover state
          input: "#2a3942",     // input bg
          bubble_out: "#005c4b", // outgoing bubble
          bubble_in: "#202c33", // incoming bubble
          teal: "#00a884",      // WhatsApp teal
          teal_dark: "#008069",
          text: "#e9edef",      // primary text
          text_secondary: "#8696a0", // secondary text
          icon: "#aebac1",      // icon color
          border: "#313d45",    // border color
          unread: "#00a884",    // unread badge
          search: "#1c2b33",    // search input bg
        },
        // Light theme (iMessage inspired)
        light: {
          bg: "#f0f2f5",
          sidebar: "#ffffff",
          panel: "#f0f2f5",
          hover: "#f5f6f6",
          bubble_out: "#0084ff",
          bubble_in: "#ffffff",
          text: "#111b21",
          text_secondary: "#667781",
          border: "#e9edef",
        },
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      fontSize: {
        "2xs": ["10px", "14px"],
        "xxs": ["11px", "16px"],
      },
      spacing: {
        "safe-bottom": "env(safe-area-inset-bottom, 0px)",
        "safe-top": "env(safe-area-inset-top, 0px)",
      },
      animation: {
        "fade-in": "fadeIn 0.15s ease-out",
        "fade-up": "fadeUp 0.2s ease-out",
        "slide-left": "slideLeft 0.25s cubic-bezier(0.4,0,0.2,1)",
        "slide-right": "slideRight 0.25s cubic-bezier(0.4,0,0.2,1)",
        "slide-up": "slideUp 0.25s cubic-bezier(0.4,0,0.2,1)",
        "slide-down": "slideDown 0.2s cubic-bezier(0.4,0,0.2,1)",
        "scale-in": "scaleIn 0.15s ease-out",
        "bubble-in": "bubbleIn 0.2s cubic-bezier(0.34,1.56,0.64,1)",
        "bounce-sm": "bounceSm 0.8s ease-in-out infinite",
        "typing-dot": "typingDot 1.4s ease-in-out infinite",
        "pulse-gentle": "pulseGentle 2s ease-in-out infinite",
        "ripple": "ripple 0.6s linear",
        border: "border 4s linear infinite",
      },
      keyframes: {
        border: { to: { "--border-angle": "360deg" } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        fadeUp: { from: { opacity: 0, transform: "translateY(4px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        slideLeft: { from: { transform: "translateX(100%)", opacity: 0 }, to: { transform: "translateX(0)", opacity: 1 } },
        slideRight: { from: { transform: "translateX(-100%)", opacity: 0 }, to: { transform: "translateX(0)", opacity: 1 } },
        slideUp: { from: { transform: "translateY(16px)", opacity: 0 }, to: { transform: "translateY(0)", opacity: 1 } },
        slideDown: { from: { transform: "translateY(-8px)", opacity: 0 }, to: { transform: "translateY(0)", opacity: 1 } },
        scaleIn: { from: { transform: "scale(0.92)", opacity: 0 }, to: { transform: "scale(1)", opacity: 1 } },
        bubbleIn: { from: { transform: "scale(0.8) translateY(4px)", opacity: 0 }, to: { transform: "scale(1) translateY(0)", opacity: 1 } },
        bounceSm: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-4px)" } },
        typingDot: {
          "0%,60%,100%": { transform: "translateY(0)", opacity: 0.4 },
          "30%": { transform: "translateY(-5px)", opacity: 1 },
        },
        pulseGentle: { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.6 } },
        ripple: {
          "0%": { transform: "scale(0)", opacity: 0.4 },
          "100%": { transform: "scale(4)", opacity: 0 },
        },
      },
      boxShadow: {
        glow: "0 0 20px rgba(0,168,132,0.3)",
        "glow-lg": "0 0 40px rgba(0,168,132,0.2)",
        glass: "0 8px 32px rgba(0,0,0,0.35)",
        bubble: "0 1px 2px rgba(0,0,0,0.25)",
        header: "0 2px 8px rgba(0,0,0,0.15)",
        float: "0 4px 24px rgba(0,0,0,0.3)",
        "float-lg": "0 8px 40px rgba(0,0,0,0.35)",
        input: "inset 0 1px 3px rgba(0,0,0,0.1)",
      },
      backdropBlur: {
        xs: "2px",
        "2xl": "40px",
      },
      borderRadius: {
        "2.5xl": "20px",
        "3.5xl": "28px",
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        catchup_dark: {
          primary: "#00a884",
          "primary-content": "#ffffff",
          secondary: "#8b5cf6",
          accent: "#34d399",
          neutral: "#202c33",
          "base-100": "#111b21",
          "base-200": "#202c33",
          "base-300": "#2a3942",
          "base-content": "#e9edef",
          info: "#3b82f6",
          success: "#00a884",
          warning: "#f59e0b",
          error: "#ef4444",
        },
        catchup_light: {
          primary: "#0084ff",
          "primary-content": "#ffffff",
          secondary: "#6366f1",
          accent: "#10b981",
          neutral: "#f0f2f5",
          "base-100": "#ffffff",
          "base-200": "#f0f2f5",
          "base-300": "#e9edef",
          "base-content": "#111b21",
          info: "#3b82f6",
          success: "#00a884",
          warning: "#d97706",
          error: "#ef4444",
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
