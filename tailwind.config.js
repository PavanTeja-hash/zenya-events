/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        silk: '#FDF6F7',      // rose-quartz silk — primary background
        alabaster: '#FFFDFD', // warm alabaster — raised surfaces
        blush: '#F7E3E8',     // blush tint — washes & quiet fills
        ink: '#241117',       // espresso-burgundy — primary ink
        muted: '#6B4C56',     // softened ink for body copy
        berry: {
          DEFAULT: '#B54D69', // dusty rose-berry accent
          deep: '#93394F',    // hover / pressed
        },
        hairline: '#E8C6D0',  // 1px rose-gold dividers
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Pinyon Script"', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        display: '-0.03em',
        label: '0.22em',
      },
      boxShadow: {
        petal: '0 30px 80px -40px rgba(147, 57, 79, 0.35)',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
