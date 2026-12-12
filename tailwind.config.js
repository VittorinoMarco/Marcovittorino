/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        // schermi bassi (portatili piccoli, finestre ridotte)
        short: { raw: '(max-height: 719px)' },
      },
      colors: {
        bg: '#F2F0EB',
        surface: '#E9E6DF',
        ink: '#080B14',
        'ink-2': '#0E1322',
        accent: '#2341F5',
        'accent-light': '#5670FF',
        signal: '#FF5A2C',
        text: '#0A0E1A',
        muted: '#5E6475',
        border: '#D6D2C8',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        hero: 'clamp(2.6rem, 6.2vw, 6.4rem)',
        section: 'clamp(2.2rem, 5vw, 4.6rem)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        pulseDot: {
          '0%,100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '.35', transform: 'scale(.7)' },
        },
        floaty: {
          '0%,100%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(0,-10px,0)' },
        },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        pulseDot: 'pulseDot 1.8s ease-in-out infinite',
        floaty: 'floaty 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
