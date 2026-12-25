const assert = require('node:assert/strict')
const checkLinkedLanguage = require('./linked-language.cjs')

// Search is a plain form rendered on the server. Check the HTML, the form,
// the type filters and that every result link opens, in each language.
module.exports = async function checkSearch(context, origin, locale) {
  const am = locale === 'am'
  const { Assistant, Nav } = require('../../messages/' + locale + '.json')
  const route = origin + '/' + locale + '/search'

  async function api(q, type = 'all') {
    const response = await fetch(origin + '/api/search?' + new URLSearchParams({ q, locale, type, limit: 18 }))
    assert.equal(response.status, 200)
    const { results } = await response.json()
    assert.ok(results.every(r => r.locale === locale && r.canonicalPath.startsWith('/' + locale + '/')))
    return results
  }

  // Results are in the HTML itself, so they work without JavaScript.
  const maze = am ? 'ማዜ' : 'Maze'
  const html = await (await fetch(route + '?' + new URLSearchParams({ q: maze }))).text()
  const expected = await api(maze)
  assert.ok(expected.length > 0, 'no results for ' + maze)
  for (const { canonicalPath } of expected) {
    assert.ok(html.includes('href="' + canonicalPath + '"'), canonicalPath + ' missing from server HTML')
  }

  // Events: shown ones match, unconfirmed ones stay hidden, outside places return nothing.
  const shownEvents = ['gazze-gofa-cultural-new-year-festival', 'giya-kantho']
  const overview = await api(am ? 'ጎፋ በዓላት' : 'Gofa events')
  assert.deepEqual(overview.map(r => r.slug).sort(), shownEvents.slice().sort())
  for (const q of am
    ? ['የጎፋ የቡናና ማር ቅምሻ መቼ ነው?', 'ገበያው በሳውላ መቼ ነው?', 'በአዲስ አበባ መስቀል መቼ ነው?']
    : ['When is the Gofa coffee and honey harvest tasting?', 'When is the market in Sawla?', 'When is Meskel in Addis Ababa?']) {
    assert.deepEqual(await api(q), [], q)
  }

  // Guide pages: every one opens, and each is found by its own heading.
  // A month name finds the month-by-month page in both calendars.
  const guidePages = await api('', 'page')
  assert.equal(guidePages.length, 10, 'guide pages in search')
  for (const { canonicalPath, title, slug } of guidePages) {
    assert.equal((await fetch(origin + canonicalPath, { redirect: 'manual' })).status, 200, canonicalPath)
    assert.equal((await api(title))[0]?.slug, slug, title + ' does not find its own page first')
  }
  for (const q of am ? ['ዲሴምበር', 'ታኅሣሥ'] : ['December', 'when to go']) {
    assert.equal((await api(q))[0]?.canonicalPath, '/' + locale + '/plan/when-to-go', q)
  }
  assert.equal((await api(am ? 'ፎቶዎች' : 'photos'))[0]?.canonicalPath, '/' + locale + '/gallery')

  const page = await context.newPage()
  const opened = await page.goto(route, { waitUntil: 'networkidle' })
  assert.equal(opened.status(), 200)
  await page.getByRole('heading', { level: 1, name: Assistant.heading, exact: true }).waitFor()
  assert.equal(await page.locator('#search-results-heading').count(), 0, 'results shown before any search')

  // Type, submit, and land on a shareable address with the results.
  await page.locator('#gofa-unified-search-input').fill(maze)
  await Promise.all([
    page.waitForURL(url => url.searchParams.get('q') === maze),
    page.getByRole('button', { name: Nav.search, exact: true }).tap(),
  ])
  const links = page.locator('main section[aria-labelledby=search-results-heading] h3 a')
  assert.deepEqual(await links.evaluateAll(list => list.map(a => a.getAttribute('href'))),
    expected.map(r => r.canonicalPath))
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'search page overflows')
  for (const href of new Set(expected.map(r => r.canonicalPath.split('#')[0]))) {
    assert.equal((await fetch(origin + href, { redirect: 'manual' })).status, 200, href)
  }

  // The practical filter keeps the query and shows only travel tips.
  const telebirr = am ? 'ቴሌብር' : 'Telebirr'
  await page.goto(route + '?' + new URLSearchParams({ q: telebirr }))
  await Promise.all([
    page.waitForURL(url => url.searchParams.get('type') === 'practical_guide'),
    page.getByRole('link', { name: Assistant.typePractical, exact: true }).tap(),
  ])
  const practical = await api(telebirr, 'practical_guide')
  assert.ok(practical.length > 0, 'no travel tips for ' + telebirr)
  assert.deepEqual(await links.evaluateAll(list => list.map(a => a.getAttribute('href'))),
    practical.map(r => r.canonicalPath))
  assert.ok(practical.every(r => r.canonicalPath.startsWith('/' + locale + '/plan#')))

  // Nothing found says so in the visitor's language.
  const none = am ? 'ቅቅቅቅቅ' : 'qqqqqzzzz'
  await page.goto(route + '?' + new URLSearchParams({ q: none }))
  await page.getByText(Assistant.noSearchResults, { exact: true }).waitFor()
  await page.close()

  await checkLinkedLanguage(context, origin, locale)
  console.log(locale, 'server-rendered search, filters, event visibility, guide pages and result links passed')
}
