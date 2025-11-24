/** @type {import('@tailwindcss/postcss').Config} */
module.exports = {
  content: [
    "./**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'coliseum': {
          'green': '#008000',
          'dark-green': '#006400',
          'black': '#000000',
          'dark-black': '#0a0a0a',
          'gold': '#FFD700',
          'bronze': '#CD7F32',
          'stone': '#8B7355',
        }
      },
      animation: {
        'blob': 'blob 7s infinite',
        'float': 'float 5s infinite ease-in-out',
        'battle': 'battle 0.5s ease-in-out',
        'shake': 'shake 0.5s ease-in-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)', opacity: '0.2' },
          '50%': { transform: 'translateY(-20px) rotate(10deg)', opacity: '0.3' },
        },
        battle: {
          '0%, 100%': { transform: 'translateX(0px)' },
          '50%': { transform: 'translateX(10px)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0px)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        }
      }
    },
  },
  plugins: [],
}