/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#20242d",
        muted: "#737987",
        lavender: "#7165e3",
      },
      boxShadow: {
        card: "0 18px 50px rgba(37, 42, 58, 0.07)",
      },
    },
  },
  plugins: [],
};
