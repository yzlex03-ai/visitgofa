import tokens from '../styles/tokens.json'

// Colours for places drawn outside CSS, such as map pins and routes. They
// come from the same tokens as the site's styles, so the map matches the
// Gofa cloth palette. scripts/ci/tokens-check.mjs fails on any other hex
// colour in src/.
const pick = (name: keyof typeof tokens.color) => tokens.color[name].$value

export const CLOTH = {
  white: pick('cloth-white'),
  ink: pick('ink'),
  green: pick('cloth-green'),
  greenDeep: pick('cloth-green-deep'),
  red: pick('cloth-red'),
  redDeep: pick('cloth-red-deep'),
  redDarker: pick('cloth-red-darker'),
} as const
