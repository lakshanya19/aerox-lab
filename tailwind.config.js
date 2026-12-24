/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        aerox: {
          bg: '#070709',
          surface: '#0E0E12',
          panel: '#14141A',
          border: 'rgba(255,255,255,0.08)',
          orange: '#FF5500',
          lime: '#B6FF00',
          silver: '#C9CDD4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Syne', 'Space Grotesk', 'sans-serif'],
        grotesk: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
