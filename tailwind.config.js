/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        tinta: { 50: '#f4f6fb', 100: '#e6eaf5', 500: '#3b4a8c', 700: '#26306a', 900: '#151a3d' },
        papel: '#fbf7ef',
        acento: { 400: '#f2a93b', 500: '#e08e1b' },
      },
      fontFamily: { serif: ['Georgia', 'serif'] },
    },
  },
  plugins: [],
};
