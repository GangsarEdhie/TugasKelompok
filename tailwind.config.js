/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        choco: {
          950: '#1A0F0A',
          900: '#2B1910',
          800: '#3F2518',
          700: '#593624',
          600: '#754830',
          500: '#8F5B3E',
          400: '#B07B5B',
          300: '#CFA384',
          200: '#E6CCB5',
          100: '#F5ECE2',
          50:  '#FBF7F2',
        },
        mustard: '#EAB308',
        forest:  '#2E6F40',
      },
      boxShadow: {
        choco: '0 10px 28px -6px rgba(43, 25, 16, 0.14)',
        chocoLg: '0 20px 45px -10px rgba(26, 15, 10, 0.25)',
      },
    },
  },
  plugins: [],
};
