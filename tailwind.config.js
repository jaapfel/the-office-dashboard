/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dunder-dark': '#00072B',
        'dunder-card': '#DDE1FC',
        'dunder-blue': '#17459D',
        'dunder-accent': '#95989E',
        'paper-white': '#f8fafc',
      },
    },
  },
  plugins: [],
}