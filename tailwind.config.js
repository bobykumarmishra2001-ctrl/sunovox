/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ivory: {
          DEFAULT: '#FAF8F4',
          50: '#FDFCF9',
          100: '#FAF8F4',
          200: '#F2EEE5',
          300: '#E7E1D4',
        },
        ink: {
          DEFAULT: '#141B2D',
          light: '#24304B',
          muted: '#596379',
          subtle: '#8B93A7',
        },
        amberwarm: {
          50: '#FFF8ED',
          100: '#FDECD3',
          200: '#F9D6A5',
          500: '#D97706',
          600: '#B85D0A',
          700: '#924808',
        },
        conservatory: {
          50: '#F0F9F6',
          100: '#D6F1E7',
          500: '#15805D',
          600: '#0F6B4D',
          700: '#0B523B',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20, 27, 45, 0.04), 0 4px 16px rgba(20, 27, 45, 0.04)',
        card: '0 1px 3px rgba(20, 27, 45, 0.05), 0 10px 28px -12px rgba(20, 27, 45, 0.08)',
        lift: '0 12px 32px -12px rgba(20, 27, 45, 0.14)',
      },
    },
  },
  plugins: [],
};
