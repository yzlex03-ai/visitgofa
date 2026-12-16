const assert = require('node:assert/strict')
const checkSearchDisclosures = require('./search-disclosures.cjs')

module.exports = async function checkAssistantTabs(context, origin, locale) {
  const labels = require('../../messages/' + locale + '.json').Assistant
  const am = locale === 'am'
  const page = await context.newPage()
  await page.setViewportSize({ width: 320, height: 640 })
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': am ? '192.0.2.32' : '192.0.2.31' })
  await page.goto(origin + '/' + locale, { waitUntil: 'networkidle' })

  // Use a non-default question so ignoring the deep link cannot pass.
  const starter = page.locator('main a[href*="/assistant?q="]').nth(1)
  const url = new URL(await starter.getAttribute('href'), origin)
  const question = url.searchParams.get('q')
  assert.equal(url.pathname, '/' + locale + '/assistant')
  assert.ok(question && (await starter.innerText()).includes(question))
  await starter.tap()
  await page.waitForURL(url.href)
  await page.waitForLoadState('networkidle')
  const input = page.locator('#gofa-assistant-question')
  assert.ok(await input.isVisible())
  assert.equal(await input.inputValue(), question)
  assert.ok((await page.locator('main [aria-live=polite]').innerText()).includes(question))

  const group = page.getByRole('tablist', { name: labels.modeLabel, exact: true })
  const tabs = group.getByRole('tab')
  const assistant = group.getByRole('tab', { name: labels.tabAssistant, exact: true })
  const search = group.getByRole('tab', { name: labels.tabSearch, exact: true })
  const focused = el => el === document.activeElement
  const key = k => page.keyboard.press(k)
  assert.equal(await tabs.count(), 2)
  assert.equal(await page.locator('[role=tabpanel]').count(), 2)
  for (const tab of [assistant, search]) {
    assert.ok(await tab.evaluate(el => {
      const panel = document.getElementById(el.getAttribute('aria-controls'))
      return !!el.id && panel?.getAttribute('role') === 'tabpanel' && panel.getAttribute('aria-labelledby') === el.id
    }))
  }
  async function selected(tab, name) {
    assert.deepEqual(await tabs.evaluateAll(els => els.map(el => el.tabIndex)), tab === assistant ? [0, -1] : [-1, 0])
    assert.equal(await group.getByRole('tab', { selected: true }).count(), 1)
    assert.equal(await tab.getAttribute('aria-selected'), 'true')
    assert.equal(await page.getByRole('tabpanel').count(), 1)
    assert.ok(await page.getByRole('tabpanel', { name, exact: true }).isVisible())
    await settle()
    const state = await tab.evaluate(el => {
      const { top, bottom } = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      const header = Math.max(0, document.querySelector('header').getBoundingClientRect().bottom)
      return {
        top, bottom, header, scrollY, height: innerHeight,
        activeRole: document.activeElement?.getAttribute('role'),
        visible: el === document.activeElement && el.matches(':focus-visible') &&
          parseFloat(style.outlineWidth) >= 2 && style.outlineStyle !== 'none' &&
          top >= header + 6 && bottom <= innerHeight - 6,
      }
    })
    assert.ok(state.visible, name + ' needs unobstructed keyboard focus ' + JSON.stringify(state))
  }

  // Hold the real reply until Search has rendered a different query.
  const api = origin + '/api/chat'
  let release
  const wait = new Promise(resolve => { release = resolve })
  await page.route(api, async route => {
    const response = await route.fetch()
    await wait
    await route.fulfill({ response })
  }, { times: 1 })
  const message = am ? 'በኦይዳ ቡና ቤት አለ?' : 'Are there any coffee houses in Oyda?'
  const query = am ? 'ሳውላ' : 'Sawla'
  const box = page.getByRole('searchbox', { name: labels.searchInputLabel })
  const panel = page.getByRole('tabpanel', { name: labels.tabSearch })
  const results = panel.locator('article')
  const settle = () => page.evaluate(async () => {
    let y = scrollY
    for (let frame = 0, steady = 0; frame < 120; frame++) {
      await new Promise(resolve => requestAnimationFrame(resolve))
      steady = scrollY === y ? steady + 1 : 0
      if (steady === 5) return
      y = scrollY
    }
    throw Error('Scroll did not settle')
  })
  const snapshot = () => panel.evaluate(el => ({
    y: window.scrollY, query: el.querySelector('input').value,
    results: [...el.querySelectorAll('article')].map(card => [card.innerText, card.querySelector('a').href]),
  }))
  let pending
  let before
  try {
    await input.fill(message)
    await input.press('Tab')
    await key('Enter')
    await page.locator('main [aria-busy=true]').waitFor({ state: 'attached' })
    for (let i = 0; i < 20 && !await assistant.evaluate(focused); i++) await key('Shift+Tab')
    await selected(assistant, labels.tabAssistant)
    // Reverse into the tab while Page Down is still scrolling the panel.
    await key('Tab')
    assert.ok(await page.getByRole('tabpanel').evaluate(focused))
    await assistant.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await settle()
    const startY = await page.evaluate(() => scrollY)
    await key('PageDown')
    await page.waitForFunction(y => scrollY > y, startY)
    await key('Shift+Tab')
    await selected(assistant, labels.tabAssistant)
    await key('ArrowRight')
    await selected(search, labels.tabSearch)
    await key('Tab')
    assert.ok(await box.evaluate(focused))
    await box.fill(query)
    await results.first().waitFor()
    // Give the visitor a deliberate scroll position independent of native focus scrolling.
    await box.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await settle()
    before = await snapshot()
    assert.ok(before.y > 0 && before.results.length > 1)
    pending = page.waitForResponse(api)
  } finally {
    release()
  }
  const response = await pending
  assert.equal(response.status(), 200)
  const data = await response.json()
  assert.equal(data.query, message)
  await page.waitForFunction(text =>
    document.querySelector('[data-testid=assistant-answer]')?.textContent === text, data.answer)
  assert.ok(await box.evaluate(focused))
  await settle()
  assert.deepEqual(await snapshot(), before)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.doesNotMatch(await panel.innerText(), /score\s*:/i)
  const names = new Set()
  for (const card of await results.all()) {
    const title = await card.locator('h3').innerText()
    const name = labels.openSourceLink + ' – ' + title
    const source = card.getByRole('link', { name, exact: true })
    assert.ok((await source.getAttribute('href')).startsWith('/' + locale + '/'))
    names.add(name)
  }
  assert.equal(names.size, before.results.length)
  await key('Shift+Tab')
  await selected(search, labels.tabSearch)
  await key('ArrowLeft')
  await selected(assistant, labels.tabAssistant)
  assert.equal(await input.inputValue(), message)
  assert.equal(await page.getByTestId('assistant-answer').innerText(), data.answer)
  await key('ArrowLeft')
  await selected(search, labels.tabSearch)
  assert.equal(await box.inputValue(), query)
  await key('ArrowRight')
  await selected(assistant, labels.tabAssistant)
  await key('End')
  await selected(search, labels.tabSearch)
  await key('Home')
  await selected(assistant, labels.tabAssistant)
  // At doubled text size the navigation can cover most of a short screen.
  await page.setViewportSize({ width: 640, height: 360 })
  const enlarged = await page.addStyleTag({ content: 'html { font-size: 200% }' })
  await key('Tab')
  assert.ok(await page.getByRole('tabpanel').evaluate(focused))
  await assistant.evaluate(el => window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - 10, behavior: 'instant',
  }))
  await key('Shift+Tab')
  await selected(assistant, labels.tabAssistant)
  await key('ArrowRight')
  await selected(search, labels.tabSearch)
  await key('ArrowLeft')
  await selected(assistant, labels.tabAssistant)
  await enlarged.evaluate(el => el.remove())
  console.log(locale, 'Page Down reversal and short-screen keyboard focus at 200% passed')
  // Re-enter the tablist with the selected tab behind the wide sticky header.
  await page.setViewportSize({ width: 1280, height: 800 })
  await key('Tab')
  assert.ok(await page.getByRole('tabpanel').evaluate(focused))
  await assistant.evaluate(el => window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - 20, behavior: 'instant',
  }))
  await key('Shift+Tab')
  await selected(assistant, labels.tabAssistant)
  // Check the Sawla link before exercising another query at enlarged text.
  await search.tap()
  const link = results.first().getByRole('link')
  const target = new URL(await link.getAttribute('href'), origin)
  await link.tap()
  await page.waitForURL(target.href)
  await page.locator('main h1').waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'), locale)
  await page.goto(origin + '/' + locale + '/assistant', { waitUntil: 'networkidle' })
  await checkSearchReflow(page, labels, am)
  console.log(locale, '200% text, destination story, empty and restored filter results passed')
  await page.close()
  console.log(locale, 'homepage starter, keyboard tabs, delayed reply,', names.size, 'named search links and navigation passed')
}

// A name found only in the destination story should survive a filter round trip.
async function checkSearchReflow(page, labels, am) {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = '200%'
    await document.fonts.ready
  })
  const panel = page.getByRole('tabpanel')
  const fits = async () => {
    assert.ok(await panel.evaluate(el =>
      document.documentElement.scrollWidth <= innerWidth && el.scrollWidth <= el.clientWidth &&
      [...document.querySelectorAll('main [role=tab],main [role=group] button')]
        .every(button => button.scrollWidth <= button.clientWidth)))
  }
  await fits()
  await page.getByRole('tab', { name: labels.tabSearch }).tap()
  const box = panel.getByRole('searchbox')
  const filters = panel.getByRole('group', { name: labels.filterEntityTypeLabel })
  const all = filters.getByRole('button', { name: labels.typeAll, exact: true })
  const business = filters.getByRole('button', { name: labels.typeBusiness, exact: true })
  const query = am ? 'ቱርሞ' : 'Turmo'
  const source = panel.locator('article a')
  const count = panel.getByRole('status').locator('strong')
  await box.fill(query)
  await source.first().waitFor()
  const path = await source.first().getAttribute('href')
  assert.equal(path, '/' + (am ? 'am' : 'en') + '/destinations/melo-koza-omo-gorge-escarpment')
  const initial = await source.count()
  assert.equal(await count.innerText(), String(initial))
  await fits()
  await box.press('Tab')
  const focused = el => el === document.activeElement
  assert.ok(await all.evaluate(focused))
  for (let i = 0; i < 10 && !await business.evaluate(focused); i++) await page.keyboard.press('Tab')
  assert.ok(await business.evaluate(focused))
  await page.keyboard.press('Space')
  await panel.getByText(labels.noSearchResults).waitFor()
  assert.equal(await count.innerText(), '0')
  assert.equal(await source.count(), 0)
  assert.ok(await business.evaluate(focused))
  assert.equal(await business.getAttribute('aria-pressed'), 'true')
  await fits()
  for (let i = 0; i < 10 && !await all.evaluate(focused); i++) await page.keyboard.press('Shift+Tab')
  assert.ok(await all.evaluate(focused))
  await page.keyboard.press('Enter')
  await source.first().waitFor()
  assert.ok(await all.evaluate(focused))
  assert.equal(await box.inputValue(), query)
  assert.equal(await source.count(), initial)
  assert.equal(await source.first().getAttribute('href'), path)
  assert.equal(await count.innerText(), String(initial))
  await fits()
  await checkSearchDisclosures(panel, labels, am ? 'am' : 'en', fits)
}
