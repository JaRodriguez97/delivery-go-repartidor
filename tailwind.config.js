/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts,scss}"],
  darkMode: "class",
  // Preflight desactivado para no sobrescribir el theming de Ionic
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        primary: "#de2817",
        "primary-dark": "#b91c0d",
        "primary-hover": "#c41f10",
        success: "#22c55e",
        pending: "#f59e0b",
        "background-light": "#f8f6f6",
        "background-dark": "#211211",
        "card-dark": "#2a1a19",
        "secondary-text": "#886663",
        "neutral-surface": "#ffffff",
        "neutral-dark-surface": "#2d1a19",
      },
      fontFamily: {
        display: ["Inter", "sans-serif"],
        title: ["'Segoe UI Black'", "'Arial Black'", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(0, 0, 0, 0.05)",
      },
      keyframes: {
        wiggle: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(300%)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        wiggle: "wiggle 1s ease-in-out infinite",
        shimmer: "shimmer 2s infinite",
      },
    },
  },
  plugins: [],
};
