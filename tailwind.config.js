/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#132238",
        ocean: "#1677ff",
        mint: "#20c997",
        leaf: "#22c55e",
        coral: "#ff6b6b",
        honey: "#f7b731",
        cloud: "#f6f8fb",
      },
      boxShadow: {
        soft: "0 18px 45px rgba(15, 35, 65, 0.10)",
        lift: "0 10px 28px rgba(15, 35, 65, 0.12)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
