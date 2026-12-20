/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        // Eduwikan app palette (landing v1, login, member & admin dashboard)
        ew: {
          navy: '#0D2D5C',
          'navy-deep': '#0A2148',
          'navy-soft': '#E6EDF8',
          yellow: '#FFD32A',
          'yellow-hover': '#F5C800',
          bg: '#F3F6FC',
          line: '#DFE6F1',
          ink: '#091F42',
          muted: '#5B6B84',
        },
        edu: {
          ocean: '#163774',
          'ocean-deep': '#0B1F47',
          'ocean-mid': '#1E4690',
          'ocean-soft': '#E5ECF6',
          sun: '#FAC70B',
          'sun-hover': '#E9B806',
          ink: '#0A1B3D',
          paper: '#FAF6EE',
          ivory: '#FCFBF7',
          slate: '#4B566D',
        },
      },
      boxShadow: {
        glow: '0 24px 60px -15px rgba(11, 31, 71, 0.22)',
        sun: '0 16px 36px -10px rgba(250, 199, 11, 0.42)',
        float: '0 20px 44px -12px rgba(10, 27, 61, 0.16)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translate3d(0, 0px, 0) rotate(0deg)' },
          '50%': { transform: 'translate3d(0, -12px, 0) rotate(0.8deg)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translate3d(0, 0px, 0) rotate(0deg)' },
          '50%': { transform: 'translate3d(0, 10px, 0) rotate(-0.8deg)' },
        },
        blobMorph: {
          '0%, 100%': { borderRadius: '54% 46% 62% 38% / 44% 56% 44% 56%' },
          '50%': { borderRadius: '42% 58% 46% 54% / 58% 42% 58% 42%' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(220%)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 6.5s ease-in-out infinite',
        'float-reverse': 'floatReverse 7.5s ease-in-out infinite',
        'blob-morph': 'blobMorph 11s ease-in-out infinite',
        shimmer: 'shimmer 2.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
