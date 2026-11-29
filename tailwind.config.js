/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        poppins: ["var(--font-poppins)", "Poppins", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        dpls: {
          blue: "#2563eb",
          bright: "#0284c7",
          sky: "#38bdf8",
          cyan: "#06b6d4",
          navy: "#070b1a",
          slate: "#475569",
          border: "#e2e8f0",
        },
      },
    },
  },
  plugins: [],
};
