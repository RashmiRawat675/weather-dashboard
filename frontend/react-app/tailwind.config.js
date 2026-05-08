 /** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'DM Sans'", "sans-serif"],
        display: ["'Clash Display'", "'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        night: {
          50:  "#f0f4ff",
          100: "#e0e9ff",
          200: "#c7d7fe",
          300: "#a5bcfd",
          400: "#8199fa",
          500: "#6171f5",
          600: "#4d52ea",
          700: "#3f40cf",
          800: "#2e2d96",
          900: "#1a1a5e",
          950: "#0d0d2b",
        },
        sky: {
          glow: "#38bdf8",
          soft: "#7dd3fc",
          pale: "#e0f2fe",
        },
        amber: {
          glow: "#fbbf24",
        },
      },
      animation: {
        "fade-up":    "fadeUp 0.5s ease forwards",
        "fade-in":    "fadeIn 0.4s ease forwards",
        "slide-down": "slideDown 0.3s ease forwards",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "float":      "float 6s ease-in-out infinite",
        "shimmer":    "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: 0 },
          "100%": { opacity: 1 },
        },
        slideDown: {
          "0%":   { opacity: 0, transform: "translateY(-10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "mesh-1": "radial-gradient(at 40% 20%, #1a1a5e 0px, transparent 50%), radial-gradient(at 80% 0%, #0d0d2b 0px, transparent 50%), radial-gradient(at 0% 50%, #1e3a5f 0px, transparent 50%)",
        "card-glow": "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
      },
      boxShadow: {
        "glow-blue":   "0 0 30px rgba(56,189,248,0.15)",
        "glow-strong": "0 0 60px rgba(56,189,248,0.25)",
        "card":        "0 4px 32px rgba(0,0,0,0.4)",
        "card-hover":  "0 8px 48px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [],
};

