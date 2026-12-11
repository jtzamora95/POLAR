/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#07070C',
        panel: '#12121A',
        line: '#24242F',
        a: '#FF3D6E',
        b: '#2DD4FF',
      },
      fontFamily: {
        display: ['"Archivo Black"', '"Arial Black"', '"Segoe UI Black"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
