/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0e100c',
        bg2: '#151811',
        ink: '#f4efe3',
        'ink-dim': '#c9c4b5',
        'ink-mute': '#8a8878',
        line: 'rgba(244,239,227,0.09)',
        line2: 'rgba(244,239,227,0.14)',
        accent: 'oklch(0.72 0.12 135)',
        'accent-2': 'oklch(0.80 0.13 85)',
        danger: 'oklch(0.70 0.18 30)',
      },
      fontFamily: {
        display: ['Fraunces', 'Instrument Serif', 'Georgia', 'serif'],
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        sans: ['Geist', '-apple-system', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'monospace'],
      },
      animation: {
        'heart-burst': 'heart-burst 900ms cubic-bezier(.2,.9,.3,1.2) forwards',
        'like-pop': 'like-pop 420ms cubic-bezier(.2,.9,.3,1.2)',
        'ink-rise': 'ink-rise 380ms cubic-bezier(.2,.8,.2,1) both',
        'sheet-up': 'sheet-up 340ms cubic-bezier(.2,.8,.2,1) both',
        'fade-in': 'fade-in 260ms ease-out both',
        skeleton: 'skeleton 1.4s linear infinite',
        'dot-pulse': 'dot-pulse 900ms infinite ease-in-out',
      },
      keyframes: {
        'heart-burst': {
          '0%': { transform: 'translate(-50%, -50%) scale(0.2)', opacity: '0' },
          '15%': { transform: 'translate(-50%, -50%) scale(1.25)', opacity: '1' },
          '50%': { transform: 'translate(-50%, -50%) scale(1.0)', opacity: '1' },
          '100%': { transform: 'translate(-50%, -50%) scale(1.3)', opacity: '0' },
        },
        'like-pop': {
          '0%': { transform: 'scale(1)' },
          '30%': { transform: 'scale(1.35)' },
          '60%': { transform: 'scale(0.92)' },
          '100%': { transform: 'scale(1)' },
        },
        'ink-rise': {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'sheet-up': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        skeleton: {
          '0%': { backgroundPosition: '-200px 0' },
          '100%': { backgroundPosition: '200px 0' },
        },
        'dot-pulse': {
          '0%, 80%, 100%': { opacity: '0.3', transform: 'scale(0.8)' },
          '40%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
