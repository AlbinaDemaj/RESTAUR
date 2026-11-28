/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F6F0E6",
        linen: "#EDE4D5",
        sand: "#D9CBB4",
        ink: "#1B1714",
        char: "#2A241F",
        smoke: "#6F655B",
        wine: { DEFAULT: "#7A1F2B", dark: "#5C1520", light: "#9B3240" },
        saffron: "#D9A441",
        olive: "#55613F",
      },
      fontFamily: {
        display: ["'Cormorant Garamond'", "Georgia", "serif"],
        sans: ["Manrope", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(27,23,20,.06), 0 12px 32px -12px rgba(27,23,20,.18)",
        lift: "0 30px 60px -25px rgba(27,23,20,.35)",
      },
      keyframes: {
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        kenburns: { from: { transform: "scale(1.08)" }, to: { transform: "scale(1)" } },
      },
      animation: {
        "fade-in": "fade-in .4s ease-out both",
        kenburns: "kenburns 7s ease-out both",
      },
    },
  },
  plugins: [],
};
