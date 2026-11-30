import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/blocks/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        gofa: {
          paper: '#FFFFFF',
          mist: '#F4F7F5',
          ink: '#0F172A',
          slate: '#334155',
          emerald: '#1B5E3F',
          forest: '#11422B',
          terracotta: '#B45309',
          ochre: '#7C2D12',
          hair: '#CBD5E1',
        },
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'var(--font-ethiopic)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'var(--font-ethiopic)', 'system-ui', 'sans-serif'],
        ethiopic: ['var(--font-ethiopic)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
