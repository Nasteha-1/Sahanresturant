/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#eff6f2',
          100: '#d7ebe0',
          200: '#b0d7c3',
          300: '#7fbca0',
          400: '#4c9c79',
          500: '#2f7f5e',
          600: '#21654a',
          700: '#1b4f3b',
          800: '#123b2e',
          900: '#0c2b21',
          950: '#061810',
        },
        cream: {
          50: '#fdfbf6',
          100: '#faf5ea',
          200: '#f3e9d3',
          300: '#ead8b3',
          400: '#dcc188',
        },
        gold: {
          50: '#fbf7ec',
          100: '#f5ebce',
          200: '#ecd79d',
          300: '#e0bd68',
          400: '#d4a843',
          500: '#c8a24b',
          600: '#a8842f',
          700: '#866726',
          800: '#6e5327',
          900: '#5e4625',
        },
        charcoal: {
          50: '#f4f5f4',
          100: '#e3e5e4',
          200: '#c7ccc9',
          300: '#a1a9a5',
          400: '#75807b',
          500: '#5a6560',
          600: '#47504c',
          700: '#3a423e',
          800: '#2b312e',
          900: '#1f2421',
          950: '#121614',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(18, 59, 46, 0.18)',
        card: '0 20px 60px -20px rgba(18, 59, 46, 0.25)',
        gold: '0 12px 30px -10px rgba(200, 162, 75, 0.5)',
      },
      backgroundImage: {
        'hero-overlay':
          'linear-gradient(90deg, rgba(6,24,16,0.92) 0%, rgba(6,24,16,0.65) 45%, rgba(6,24,16,0.15) 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        'fade-in': 'fade-in 0.5s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'scale-in': 'scale-in 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};
