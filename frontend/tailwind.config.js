/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#030712',
          800: '#0b0f19',
          700: '#151b2c',
          600: '#1f293d',
        }
      }
    },
  },
  plugins: [],
}
