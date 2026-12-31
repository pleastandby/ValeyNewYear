/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          DEFAULT: '#101734',
          deep: '#0b1026',
          soft: '#1e264d',
        },
        lavender: {
          DEFAULT: '#c7b9f5',
          muted: '#9b8bd4',
          deep: '#6b5da8',
        },
        powder: {
          DEFAULT: '#f6c4d2',
          soft: '#fae1e8',
          deep: '#e09bb0',
        },
        butter: {
          DEFAULT: '#ffe59e',
          warm: '#ffd275',
        },
        peach: {
          DEFAULT: '#f9cfb0',
        },
        cream: {
          DEFAULT: '#fdf7ee',
          muted: '#efe4d3',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        hand: ['"Caveat"', 'cursive'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 30px rgba(255, 229, 158, 0.32)',
        soft: '0 12px 40px rgba(8, 11, 28, 0.45)',
      },
    },
  },
  plugins: [],
};
