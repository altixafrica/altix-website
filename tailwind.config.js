/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cobalt: '#1747E8',
        navy: '#101828',
        mist: '#F2F4F7',
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 24px 80px rgba(16, 24, 40, 0.08)',
      },
    },
  },
  plugins: [],
}
