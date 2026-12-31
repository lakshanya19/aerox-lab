/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        aerox: {
          bg: '#EFEFEF',
          surface: '#FFFFFF',
          panel: '#FFFFFF',
          ink: '#0B0B0B',
          muted: '#595959',
        },
      },
      fontFamily: {
        sans: ['"Funnel Sans"', 'system-ui', 'sans-serif'],
        display: ['"Funnel Display"', '"Funnel Sans"', 'sans-serif'],
        grotesk: ['"Funnel Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Funnel Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
