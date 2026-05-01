export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        ink: "#17211f",
        mint: "#35c99f",
        coral: "#ff7a59",
        skyglass: "#e8f6ff"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(18, 38, 63, 0.12)"
      }
    }
  },
  plugins: []
};
