/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts}'],
  theme: {
    extend: {
      colors: {
        ink: '#0a0907',        // near-black warm base
        char: '#13110d',       // charcoal panels
        cream: '#f3e9d6',      // logo cream
        gold: '#c9a35e',       // logo gold
        goldlt: '#e6c884',     // light gold highlight
        golddk: '#8a6b34',     // deep gold
      },
      fontFamily: {
        display: ['"Cinzel"', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.35em',
      },
    },
  },
  plugins: [],
};
