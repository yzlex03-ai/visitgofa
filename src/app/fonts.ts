import localFont from 'next/font/local'

// One type family for both scripts, so English and Amharic look designed together.
// Two weights each keeps the download small on mobile data. The Ethiopic files
// are not preloaded, and they declare the Ethiopic letters as their
// unicode-range (the characters kept in the Amharic files; see
// src/fonts/README.md). Without it, any character the Latin files lack (an arrow,
// say) made English pages download an Ethiopic file just to look for it.
// Amharic pages fetch them as soon as the text needs them.
//
// The font files live in src/fonts (Noto, SIL Open Font License; see OFL.txt
// there), copied from the Fontsource packages. Building from local files means
// a build never depends on downloading fonts from Google, which failed three
// builds on Dec 22, 2026.
const serifLatin = localFont({
  src: [
    { path: '../fonts/noto-serif-display-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/noto-serif-display-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-serif-latin',
  display: 'swap',
})

const serifEthiopic = localFont({
  src: [
    { path: '../fonts/noto-serif-ethiopic-amharic-400-normal.woff2', weight: '400', style: 'normal' },
    // Bold serif is used for one Amharic text only, the site name (ጎፋን ይጎብኙ)
    // in the header and footer, so its file holds just those letters: 1.6 KB
    // instead of 38 KB. CI checks that no other bold serif Amharic text
    // appears (scripts/ci/performance.cjs; src/fonts/serif-ethiopic-600-chars.txt).
    { path: '../fonts/noto-serif-ethiopic-brand-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-serif-ethiopic',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+1200-137F' }],
})

const sansLatin = localFont({
  src: [
    { path: '../fonts/noto-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/noto-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-sans-latin',
  display: 'swap',
})

const sansEthiopic = localFont({
  src: [
    { path: '../fonts/noto-sans-ethiopic-amharic-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/noto-sans-ethiopic-amharic-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-sans-ethiopic',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+1200-137F' }],
})

// The four CSS variables, for the <html> element of every layout that draws
// the site: the locale layout and the global not-found page.
export const fontVariables = `${serifLatin.variable} ${serifEthiopic.variable} ${sansLatin.variable} ${sansEthiopic.variable}`
