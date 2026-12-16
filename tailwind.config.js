/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        crimson: {
          DEFAULT: '#ED2947',
          50: '#fef2f4',
          100: '#fde6e9',
          200: '#ff8a8f',
          300: '#ff5c63',
          400: '#f53a46',
          500: '#ED2947',
          600: '#d91a38',
          700: '#b41430',
          800: '#93152e',
          900: '#7a162c',
        },
        charcoal: {
          DEFAULT: '#303B45',
          50: '#f6f7f8',
          100: '#eceef1',
          200: '#d4d9df',
          300: '#b1b9c3',
          400: '#8b96a3',
          500: '#68737D',
          600: '#525c66',
          700: '#303B45',
          800: '#202830',
          900: '#101418',
          950: '#0a0d10',
        },
        offwhite: '#F5F5F3',
        paper: '#ECECE8',
        azure: {
          DEFAULT: '#1E4D8C',
          50: '#f0f5fc',
          100: '#dde9f8',
          200: '#c3d7f2',
          300: '#99bce8',
          400: '#6898db',
          500: '#4678cc',
          600: '#1E4D8C',
          700: '#1a4180',
          800: '#19376a',
          900: '#192f58',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        condensed: ['"Bebas Neue"', '"Arial Narrow"', 'sans-serif'],
      },
      transitionTimingFunction: {
        premium: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      letterSpacing: {
        tightest: '-0.04em',
      },
      maxWidth: {
        '7xl': '80rem',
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
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'fab-enter': {
          '0%': { opacity: '0', transform: 'translateY(16px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'fab-pulse': {
          '0%, 100%': { boxShadow: '0 10px 28px -10px rgba(30, 77, 140, 0.55), 0 0 0 0 rgba(70, 120, 204, 0.35)' },
          '50%': { boxShadow: '0 14px 34px -10px rgba(30, 77, 140, 0.65), 0 0 0 10px rgba(70, 120, 204, 0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.8s ease both',
        marquee: 'marquee 32s linear infinite',
        'fab-enter': 'fab-enter 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fab-pulse': 'fab-pulse 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
