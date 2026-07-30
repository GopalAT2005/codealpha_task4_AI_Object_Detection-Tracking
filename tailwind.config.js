/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef4ff', 100: '#d9e6ff', 200: '#b3ccff', 300: '#80a8ff',
          400: '#4d7fff', 500: '#2f5cff', 600: '#1e40e6', 700: '#1a34b4',
          800: '#182c8f', 900: '#182a72',
        },
        accent: {
          400: '#22d3ee', 500: '#06b6d4', 600: '#0891b2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(47,92,255,0.45)',
      },
      keyframes: {
        fadeInUp: { '0%': { opacity: 0, transform: 'translateY(12px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        pulseSoft: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.55 } },
      },
      animation: {
        fadeInUp: 'fadeInUp 0.5s ease-out both',
        pulseSoft: 'pulseSoft 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
