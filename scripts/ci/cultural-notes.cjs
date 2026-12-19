const assert = require('node:assert/strict')

module.exports = async function checkCulturalNotes(context, origin, locale) {
  const am = locale === 'am'
  const { Assistant, Events } = require('../../messages/' + locale + '.json')
  const page = await context.newPage()
  const headers = { 'x-forwarded-for': am ? '192.0.2.42' : '192.0.2.41' }
  await page.setExtraHTTPHeaders(headers)
  await page.setViewportSize({ width: 390, height: 844 })
  const route = origin + '/' + locale + '/search'
  const api = origin + '/api/chat'
  // The Sawla market and the coffee and honey tasting are hidden until the zone
  // office confirms them, so Search must not find them. Gazze is checked twice:
  // once through chat and once through the Search tab.
  const gazze = am ? 'ጋዜ መስቀል መቼ ነው?' : 'When is Gazze Maskala?'
  const cases = [
    ['gazze-gofa-cultural-new-year-festival', gazze],
    ['gazze-gofa-cultural-new-year-festival', gazze],
  ]
  const shownEvents = ['gazze-gofa-cultural-new-year-festival', 'giya-kantho']
  const hidden = am
    ? ['የጎፋ የቡናና ማር ቅምሻ መቼ ነው?', 'ገበያው በሳውላ መቼ ነው?']
    : ['When is the Gofa coffee and honey harvest tasting?', 'When is the market in Sawla?']

  async function follow(link, note) {
    assert.equal(await link.getAttribute('href'), note.canonicalPath)
    await link.tap()
    await page.waitForURL(origin + note.canonicalPath)
    const card = page.locator('article#' + note.slug)
    await card.waitFor()
    assert.equal(await card.locator('h2').innerText(), note.title)
    assert.ok((await card.innerText()).includes(Events.checkLocally))
    // A correct URL alone doesn't guarantee the warning is visible below the header.
    await page.waitForFunction(label => {
      const target = document.getElementById(location.hash.slice(1))
      if (!target || target !== document.activeElement) return false
      const warning = target.querySelector('p')
      const rect = warning?.getBoundingClientRect()
      return warning?.innerText === label && rect.top >= document.querySelector('header').getBoundingClientRect().bottom &&
        rect.bottom <= innerHeight
    }, Events.unconfirmed)
  }

  async function search(q) {
    const response = await fetch(origin + '/api/search?' + new URLSearchParams({ q, locale }))
    assert.equal(response.status, 200)
    return (await response.json()).results
  }

  const outside = am ? 'በአዲስ አበባ መስቀል መቼ ነው?' : 'When is Meskel in Addis Ababa?'
  assert.deepEqual(await search(outside), [])
  const overview = await search(am ? 'ጎፋ በዓላት' : 'Gofa events')
  assert.deepEqual(overview.map(r => r.slug).sort(), shownEvents.slice().sort())
  for (const q of hidden) assert.deepEqual(await search(q), [], q)
  for (const { title, slug } of overview) {
    assert.equal((await search(title))[0]?.slug, slug)
  }

  for (const [index, [slug, message]] of cases.entries()) {
    const results = await search(message)
    assert.deepEqual(results.map(r => r.slug), [slug], message)
    const [note] = results
    assert.equal(note.canonicalPath, '/' + locale + '/events#' + slug)
    assert.equal(note.recordType, 'cultural_note')
    assert.equal(note.verificationStatus, 'schedule_not_provided')
    assert.ok(note.summary.includes(Events.unconfirmed))
    assert.equal(note.entityType, 'event')

    await page.goto(route, { waitUntil: 'networkidle' })
    const chat = index === 0
    let response
    if (chat) {
      await page.locator('#gofa-assistant-question').fill(message)
      const pending = page.waitForResponse(r => r.url() === api && r.request().method() === 'POST')
      await page.locator('main form button[type=submit]').tap()
      response = await pending
      assert.equal(response.status(), 200)
    } else {
      response = await fetch(api, {
        method: 'POST',
        headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify({ message, locale, durationDays: 4 }),
      })
      assert.equal(response.status, 200)
    }
    const data = await response.json()
    assert.deepEqual(data.citations.map(c => c.canonicalPath), [note.canonicalPath])
    assert.ok(data.answer.includes(note.summary))
    assert.equal(data.budgetEstimate, undefined)
    assert.doesNotMatch(data.answer, /\d{4}-\d\d-\d\d|\d+:\d\d|\b(?:ETB|USD)\b/)
    if (chat) {
      const answer = page.getByTestId('assistant-answer')
      await page.waitForFunction(text => document.querySelector('[data-testid=assistant-answer]')?.textContent === text, data.answer)
      assert.ok(await answer.isVisible())
      await follow(page.locator('main [aria-live=polite] article a'), note)
    } else {
      await page.getByRole('tab', { name: Assistant.tabSearch }).tap()
      const panel = page.getByRole('tabpanel')
      await panel.getByRole('searchbox').fill(message)
      const first = panel.getByRole('article').first()
      await first.getByText(note.summary, { exact: true }).waitFor()
      await follow(first.getByRole('link'), note)
    }
  }
  await page.close()
  console.log(locale, 'cultural notes passed Search, chat, source navigation, hidden items and visible date warnings')
}
