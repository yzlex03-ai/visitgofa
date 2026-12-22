import type { Config } from 'tailwindcss'
import tokens from './src/styles/tokens.json'

const { color } = tokens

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
        // Values live in src/styles/tokens.json. The class names are kept so
        // existing components pick up the cloth palette unchanged.
        gofa: {
          paper: color['cloth-white'].$value,
          mist: color.mist.$value,
          ink: color.ink.$value,
          slate: color['ink-soft'].$value,
          emerald: color['cloth-green'].$value,
          forest: color['cloth-green-deep'].$value,
          terracotta: color['cloth-red-deep'].$value,
          ochre: color['cloth-red-darker'].$value,
          hair: color.line.$value,
          stripe: color['cloth-red'].$value,
        },
      },
      fontFamily: {
        display: ['var(--font-serif-latin)', 'var(--font-serif-ethiopic)', 'Georgia', 'serif'],
        sans: ['var(--font-sans-latin)', 'var(--font-sans-ethiopic)', 'system-ui', 'sans-serif'],
        ethiopic: ['var(--font-sans-ethiopic)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
