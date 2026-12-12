/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          warm: '#FAF9F6',
          sand: '#D8C6AA',
          sandDark: '#9A7D56',
          sandAccent: '#7C6242',
          beige: '#EAE2D6',
          silver: '#A7A9AC',
          charcoal: '#333333',
          carbon: '#171717',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(23, 23, 23, 0.06)',
        card: '0 2px 12px -2px rgba(23, 23, 23, 0.05)',
        elevated: '0 16px 40px -12px rgba(23, 23, 23, 0.12)',
      },
    },
  },
  plugins: [],
};
