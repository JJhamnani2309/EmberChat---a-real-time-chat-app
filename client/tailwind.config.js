/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#ea580c",
        "background-light": "#f8f6f5",
        "background-dark": "#1c1917",
        "stone-800": "#292524",
        "stone-700": "#44403c",
      },
      fontFamily: {
        "display": ["Plus Jakarta Sans"],
        "inter": ["Inter", "sans-serif"],
        "fraunces": ["Fraunces", "serif"],
        "unbounded": ["Unbounded", "sans-serif"],
        "instrument": ["Instrument Serif", "serif"],
        "space": ["Space Grotesk", "sans-serif"]
      },
    },
  },
  plugins: [],
}
