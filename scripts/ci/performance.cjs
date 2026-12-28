const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

// Budgets for what a phone downloads before the page's load event, with no
// scrolling, in compressed bytes. AGENTS.md sets 150 KB of JavaScript and
// about 500 KB in total for a content page. Fonts are split by language:
// English pages need only the four small Latin files; Amharic pages also need
// the Ethiopic files, cut down to the Amharic letters, and the bold serif one
// to the letters of the site's Amharic name (src/fonts/README.md).
const KB = 1024
// Both languages keep to the 500 KB total since the satellite views got
// phone-sized copies (Amharic Maze went from 505 KB to 446 KB).
const budgets = {
  script: 150 * KB,
  total: { en: 500 * KB, am: 500 * KB },
  font: { en: 70 * KB, am: 200 * KB },
}

const boldSerifLetters = fs
  .readFileSync(path.join(__dirname, '../../src/fonts/serif-ethiopic-600-chars.txt'), 'utf8')
  .trim()

const pages = (placeSlug) => [
  '', '/destinations/' + placeSlug, '/areas', '/things-to-do', '/plan', '/plan/when-to-go',
  '/plan/travel-with-care', '/plan/saved', '/news', '/gallery', '/culture', '/about', '/contact',
  '/search?q=Sawla', '/map',
]

// Each page gets a fresh phone context, so nothing comes from an earlier
// page's cache: this is a first visit.
async function measure(browser, origin, url) {
  const context = await browser.newContext({
    isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, serviceWorkers: 'block',
  })
  await context.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  )
  const page = await context.newPage()
  const bytes = { script: 0, font: 0, image: 0, other: 0 }
  const sizes = []
  page.on('requestfinished', (request) => {
    sizes.push(
      request.sizes().then(({ responseBodySize, responseHeadersSize }) => {
        const type = request.resourceType()
        const key = type in bytes ? type : 'other'
        bytes[key] += responseBodySize + responseHeadersSize
      }),
    )
  })
  try {
    const response = await page.goto(url, { waitUntil: 'load', timeout: 45_000 })
    assert.equal(response.status(), 200, url)
    await Promise.all(sizes)
    page.removeAllListeners('requestfinished')
    const layout = await page.evaluate(
      () =>
        new Promise((resolve) => {
          let shift = 0
          let lcp
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) if (!entry.hadRecentInput) shift += entry.value
          }).observe({ type: 'layout-shift', buffered: true })
          new PerformanceObserver((list) => {
            const last = list.getEntries().at(-1)
            if (last?.element) {
              const el = last.element
              lcp = { tag: el.tagName, loading: el.getAttribute('loading'), priority: el.getAttribute('fetchpriority') }
            }
          }).observe({ type: 'largest-contentful-paint', buffered: true })
          const images = [...document.querySelectorAll('main img')].map((img) => ({
            src: img.getAttribute('src'),
            sized: img.hasAttribute('width') && img.hasAttribute('height'),
            loading: img.getAttribute('loading'),
            priority: img.getAttribute('fetchpriority'),
            hero: !!img.closest('figure[data-photo]') && img.closest('figure[data-photo]') === document.querySelector('main figure[data-photo]'),
            zone: !!img.closest('figure[data-photo]'),
          }))
          // Amharic letters set in the bold serif face (font-display at 600 or
          // more), which holds only the letters of the site's Amharic name.
          const boldSerifEthiopic = new Set()
          for (const el of document.querySelectorAll('body *')) {
            const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('')
            if (!/[\u1200-\u137F]/.test(own)) continue
            const style = getComputedStyle(el)
            if (Number(style.fontWeight) >= 600 && /serifEthiopic/.test(style.fontFamily)) {
              for (const ch of own) if (/[\u1200-\u137F]/.test(ch)) boldSerifEthiopic.add(ch)
            }
          }
          setTimeout(() => resolve({ shift, lcp, images, boldSerifEthiopic: [...boldSerifEthiopic] }), 250)
        }),
    )
    return { bytes, total: Object.values(bytes).reduce((a, b) => a + b, 0), ...layout }
  } finally {
    await context.close()
  }
}

async function checkPerformance(browser, origin, locale, placeSlug) {
  const rows = []
  for (const path of pages(placeSlug)) {
    const url = origin + '/' + locale + path
    const m = await measure(browser, origin, url)
    const kb = (n) => Math.round(n / KB) + ' KB'
    rows.push(`${locale}${path || '/'}: JS ${kb(m.bytes.script)}, fonts ${kb(m.bytes.font)}, images ${kb(m.bytes.image)}, total ${kb(m.total)}, CLS ${m.shift.toFixed(3)}`)
    assert.ok(m.bytes.script <= budgets.script, `${url} loads ${kb(m.bytes.script)} of JavaScript; the budget is ${kb(budgets.script)}`)
    assert.ok(m.bytes.font <= budgets.font[locale], `${url} loads ${kb(m.bytes.font)} of fonts; the budget is ${kb(budgets.font[locale])}`)
    assert.ok(m.total <= budgets.total[locale], `${url} loads ${kb(m.total)} before the load event; the budget is ${kb(budgets.total[locale])}`)
    assert.ok(m.shift < 0.1, `${url} shifts its layout by ${m.shift.toFixed(3)} (CLS); it must stay under 0.1`)
    // Every image in the content has its size reserved, so nothing jumps.
    for (const img of m.images) assert.ok(img.sized, `${url}: ${img.src} has no width and height`)
    // The place's main photo loads first; every other zone photo waits until
    // it is near the screen.
    for (const img of m.images.filter((i) => i.zone)) {
      if (img.hero) {
        assert.notEqual(img.loading, 'lazy', `${url}: the main photo must not be lazy-loaded`)
        assert.equal(img.priority, 'high', `${url}: the main photo should be fetched with high priority`)
      } else {
        assert.equal(img.loading, 'lazy', `${url}: ${img.src} should be lazy-loaded`)
      }
    }
    // Every Amharic letter set in bold serif must be in the cut-down bold serif
    // file; any other would be drawn by the phone's own font.
    // The site name is in the header of every page, so an Amharic page with
    // none found means this check has stopped seeing the face.
    if (locale === 'am') assert.ok(m.boldSerifEthiopic.length > 0, `${url}: found no bold serif Amharic text; the font check no longer recognises the face`)
    const missing = m.boldSerifEthiopic.filter((ch) => !boldSerifLetters.includes(ch))
    assert.deepEqual(missing, [], `${url} sets ${missing.join('')} in bold serif, which src/fonts/noto-serif-ethiopic-brand-600-normal.woff2 lacks (see src/fonts/README.md)`)
    // The largest thing on screen must never wait for lazy loading.
    if (m.lcp?.tag === 'IMG') assert.notEqual(m.lcp.loading, 'lazy', `${url}: the largest image on screen is lazy-loaded`)
  }
  console.log(`Performance budgets passed in ${locale.toUpperCase()}:\n  ` + rows.join('\n  '))
}

module.exports = checkPerformance
