const assert = require('node:assert/strict')

module.exports = async function checkPracticalLinks(context, origin, locale) {
  const { Assistant, Practical } = require('../../messages/' + locale + '.json')
  const am = locale === 'am'
  const page = await context.newPage()
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': am ? '192.0.2.52' : '192.0.2.51' })
  await page.setViewportSize({ width: 390, height: 844 })
  const route = origin + '/' + locale + '/assistant'
  const base = '/' + locale + '/practical'
  const money = 'banking-telebirr-and-mobile-connectivity'
  const packing = 'packing-checklist-highlands-and-savanna'

  async function checkTarget(slug) {
    await page.waitForURL(origin + base + '#' + slug)
    await page.waitForFunction(id => {
      const card = document.getElementById(id)
      const rect = card?.querySelector('h2')?.getBoundingClientRect()
      return card && document.activeElement === card && rect &&
        rect.top >= document.querySelector('header').getBoundingClientRect().bottom && rect.bottom <= innerHeight
    }, slug)
  }

  await page.goto(route, { waitUntil: 'networkidle' })
  await page.locator('#gofa-assistant-question').fill(
    am ? 'በጎፋ ቴሌብር መጠቀም እችላለሁ?' : 'Can I use Telebirr in Gofa?')
  const pending = page.waitForResponse(r => r.url() === origin + '/api/chat' && r.request().method() === 'POST')
  await page.locator('main form button[type=submit]').tap()
  const response = await pending
  assert.equal(response.status(), 200)
  const { citations } = await response.json()
  assert.deepEqual(citations.map(c => c.canonicalPath), [base + '#' + money])
  await page.locator('main [aria-live=polite] article a').tap()
  await checkTarget(money)
  const guides = page.locator('main article')
  const all = await fetch(origin + '/api/search?type=practical_guide&locale=' + locale)
  const { results } = await all.json()
  assert.equal(results.length, 6)
  for (const guide of results) {
    assert.equal(guide.canonicalPath, base + '#' + guide.slug)
    assert.equal(await page.locator('article#' + guide.slug + ' h2').innerText(), guide.title)
  }
  const item = page.getByRole('checkbox').first()
  const wasChecked = await item.isChecked()
  await item.tap()
  assert.equal(await item.isChecked(), !wasChecked)
  await page.getByRole('button', { name: Practical.topicPacking, exact: true }).tap()
  assert.equal(await guides.count(), 1)
  assert.equal(await guides.getAttribute('id'), packing)
  await page.getByRole('button', { name: Practical.topicAll, exact: true }).tap()
  assert.equal(await guides.count(), 6)
  assert.ok(await page.locator('#guide-booking-request').isVisible())
  assert.equal(await item.isChecked(), !wasChecked)
  await item.tap()
  assert.equal(await item.isChecked(), wasChecked)

  await page.goto(route, { waitUntil: 'networkidle' })
  await page.getByRole('tab', { name: Assistant.tabSearch }).tap()
  const panel = page.getByRole('tabpanel')
  const payment = am ? 'ቴሌብር' : 'Telebirr'
  await panel.getByRole('searchbox').fill(payment)
  const first = panel.locator('article a').first()
  assert.equal(await first.getAttribute('href'), base + '#' + money)
  const params = new URLSearchParams({ locale, q: payment })
  const responseAll = await fetch(origin + '/api/search?' + params)
  const general = (await responseAll.json()).results
  assert.equal(general[0]?.slug, money)
  assert.ok(!general.some(r => r.entityType === 'itinerary'))
  await panel.getByRole('button', { name: Assistant.typePractical, exact: true }).tap()
  for (const [query, slug] of [
    [am ? 'ቴሌብር' : 'Telebirr', money],
    [am ? 'ኤቲኤም' : 'ATM', money],
    [am ? 'የጉዞ ቁሳቁሶች' : 'Packing', packing],
  ]) {
    const params = new URLSearchParams({ locale, q: query, type: 'practical_guide' })
    const result = await fetch(origin + '/api/search?' + params)
    const { results: hits } = await result.json()
    assert.equal(hits[0]?.slug, slug, query)
    await panel.getByRole('searchbox').fill(query)
    assert.equal(await panel.locator('article a').first().getAttribute('href'), base + '#' + slug)
  }
  await panel.locator('article a').first().tap()
  await checkTarget(packing)
  await page.close()
  console.log(locale, 'six practical source anchors, Telebirr and packing navigation, ATM search and topic filters passed')
}
