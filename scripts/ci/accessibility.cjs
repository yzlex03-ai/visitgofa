const assert = require('node:assert/strict')
// axe-core is installed next to playwright-core in the isolated test-runner
// folder (see .github/workflows/quality.yml), not in the app's dependencies.
const { source } = require('axe-core')
const checkReflow = require('./reflow.cjs')

// WCAG 2.0 and 2.1 levels A and AA, plus three structure rules the guide
// relies on: no skipped heading levels, one h1 and one main landmark.
const runOnly = {
  type: 'tag',
  values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
}
const extraRules = ['heading-order', 'page-has-heading-one', 'landmark-one-main']

async function audit(page) {
  await page.evaluate(source)
  return page.evaluate(
    async ({ runOnly, extraRules }) => {
      const options = { resultTypes: ['violations'] }
      const wcag = await window.axe.run(document, { ...options, runOnly })
      const structure = await window.axe.run(document, {
        ...options,
        runOnly: { type: 'rule', values: extraRules },
      })
      return [...wcag.violations, ...structure.violations].map((v) => ({
        id: v.id,
        help: v.help,
        nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
      }))
    },
    { runOnly, extraRules },
  )
}

// Homepage, a place page with photos, Gofa by area, Things to do, Plan your
// trip, Gofa month by month, Travel with care, My trip sheet, News, About, Culture and heritage, Contact,
// Search (results, a filter and no results), Gofa in pictures and two
// not-found pages, in the context's language; then My trip sheet and a place
// page with a place saved.
async function checkAccessibility(context, origin, locale, placeSlug) {
  const paths = [
    ['', 200],
    ['/destinations/' + placeSlug, 200],
    ['/areas', 200],
    ['/things-to-do', 200],
    ['/plan', 200],
    ['/plan/when-to-go', 200],
    ['/plan/travel-with-care', 200],
    ['/plan/saved', 200],
    ['/news', 200],
    ['/about', 200],
    ['/culture', 200],
    ['/contact', 200],
    ['/search?q=Sawla', 200],
    ['/search?q=Sawla&type=destination', 200],
    ['/search?q=Sawla&type=page', 200],
    ['/search?q=qqqqqzzzz', 200],
    ['/gallery', 200],
    ['/map', 200],
    ['/no-such-page', 404],
    ['/destinations/no-such-place', 404],
  ]
  const page = await context.newPage()
  const width = page.viewportSize()?.width
  const found = []
  try {
    for (const [path, status] of paths) {
      const url = origin + '/' + locale + path
      // 'load' waits for the page and its eager images. Photos below the fold
      // load lazily and are not needed for the audit, so this stays well
      // inside the 45 s that place pages are allowed elsewhere.
      // The server's HTML sets the page language itself, before any JavaScript
      // runs: screen readers and browsers without JavaScript read it as sent.
      const html = await (await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(10_000) })).text()
      assert.match(html, new RegExp(`<html lang="${locale}"`), url + ' server HTML lang')
      const response = await page.goto(url, { waitUntil: 'load', timeout: 45_000 })
      assert.equal(response.status(), status, url)
      assert.equal(await page.locator('html').getAttribute('lang'), locale, url + ' lang')
      for (const v of await audit(page)) {
        found.push(`${url}: ${v.id} (${v.help}) at ${v.nodes.join(', ')}`)
      }
      // WCAG 1.4.10 and 1.4.4: at 320 px wide with text at 200%, nothing
      // spills sideways. Checked once per page, at phone size.
      if (width && width < 500) {
        try {
          await checkReflow(page, page.locator('main').first())
        } catch (error) {
          found.push(`${url}: reflow at 320 px with 200% text: ${error.message.split('\n')[0]}`)
        }
      }
    }
    // My trip sheet with places on it: the list, its buttons and links. The
    // empty sheet is audited above. Saved places live in this browser only.
    const sheet = origin + '/' + locale + '/plan/saved'
    await page.evaluate((slug) => localStorage.setItem('visitgofa:saved-places', JSON.stringify([slug])), placeSlug)
    await page.goto(sheet, { waitUntil: 'load', timeout: 45_000 })
    await page.locator(`li[data-saved-place="${placeSlug}"]`).waitFor()
    for (const v of await audit(page)) {
      found.push(`${sheet} (one saved place): ${v.id} (${v.help}) at ${v.nodes.join(', ')}`)
    }
    // The place page once it is saved: the button's pressed state.
    const place = origin + '/' + locale + '/destinations/' + placeSlug
    await page.goto(place, { waitUntil: 'load', timeout: 45_000 })
    await page.locator(`button[data-save-place="${placeSlug}"][aria-pressed="true"]`).waitFor()
    for (const v of await audit(page)) {
      found.push(`${place} (saved): ${v.id} (${v.help}) at ${v.nodes.join(', ')}`)
    }
    await page.evaluate(() => localStorage.removeItem('visitgofa:saved-places'))
  } finally {
    await page.close()
  }
  assert.deepEqual(found, [], 'Accessibility problems found:\n' + found.join('\n'))
  console.log(`Accessibility passed in ${locale.toUpperCase()}${width ? ' at ' + width + ' px' : ''}: ${paths.length} pages and 2 saved-place states, WCAG 2.1 A and AA rules with no violations${width && width < 500 ? ', and no sideways scrolling at 320 px with 200% text' : ''}`)
}

module.exports = checkAccessibility
