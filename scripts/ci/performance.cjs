const assert = require('node:assert/strict')

// Budgets for what a phone downloads before the page's load event, with no
// scrolling, in compressed bytes. AGENTS.md sets 150 KB of JavaScript and
// about 500 KB in total for a content page. Fonts are split by language:
// English pages need only the four small Latin files; Amharic pages also need
// the four Ethiopic files, cut down to the Amharic letters (src/fonts/README.md).
const KB = 1024
// Both languages keep to the 500 KB total since the satellite views got
// phone-sized copies (Amharic Maze went from 505 KB to 446 KB).
const budgets = {
  script: 150 * KB,
  total: { en: 500 * KB, am: 500 * KB },
  font: { en: 70 * KB, am: 235 * KB },
}

const pages = (placeSlug) => [
  '', '/destinations/' + placeSlug, '/areas', '/things-to-do', '/plan', '/plan/when-to-go',
  '/plan/travel-with-care', '/plan/saved', '/news', '/gallery', '/culture', '/about', '/contact',
  '/search?q=Sawla',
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
          setTimeout(() => resolve({ shift, lcp, images }), 250)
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
    // The largest thing on screen must never wait for lazy loading.
    if (m.lcp?.tag === 'IMG') assert.notEqual(m.lcp.loading, 'lazy', `${url}: the largest image on screen is lazy-loaded`)
  }
  console.log(`Performance budgets passed in ${locale.toUpperCase()}:\n  ` + rows.join('\n  '))
}

module.exports = checkPerformance
