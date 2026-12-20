const assert = require('node:assert/strict')
const checkAssistantTabs = require('./assistant-tabs.cjs')
const checkCulturalNotes = require('./cultural-notes.cjs')
const checkPracticalLinks = require('./practical-links.cjs')
const checkLinkedLanguage = require('./linked-language.cjs')
const checkPlannerSources = require('./planner-sources.cjs')
const checkDirectoryChat = require('./directory-chat.cjs')

module.exports = async function checkAssistant(context, origin, locale) {
  const am = locale === 'am'
  const api = origin + '/api/chat'
  const response = await fetch(api + '?eval=true&locale=' + locale)
  assert.equal(response.status, 200)
  const { evaluationSuite: suite, starterPrompts } = await response.json()
  assert.ok(suite.totalCases >= 48)
  assert.equal(suite.results.length, suite.totalCases)
  assert.deepEqual(suite.results.filter(r => !r.passed), [])
  assert.equal(suite.passedCases, suite.totalCases)
  assert.equal(suite.allPassed, true)
  console.log('Executed', suite.totalCases, 'assistant benchmark cases via HTTP')

  await checkDirectoryChat(origin, locale)
  const page = await context.newPage()
  const route = origin + '/' + locale + '/search'
  const opened = await page.goto(route, { waitUntil: 'networkidle' })
  assert.equal(opened.status(), 200)
  const input = page.locator('#gofa-assistant-question')
  const submit = page.locator('main form button[type=submit]')
  const answer = page.getByTestId('assistant-answer')
  const links = page.locator('main [aria-live=polite] article a')
  const seen = new Set()
  let submissions = 0
  async function ask(message, firstPath, required, starter = false) {
    if (!starter) await input.fill(message)
    const pending = page.waitForResponse(r => r.url() === api && r.request().method() === 'POST')
    if (starter) await page.getByRole('button', { name: message, exact: true }).tap()
    else await submit.tap()
    const res = await pending
    assert.equal(res.status(), 200, message)
    const data = await res.json()
    submissions++
    assert.equal(data.locale, locale)
    assert.equal(data.query, message)
    assert.match(data.answer, required)
    assert.doesNotMatch(data.answer, /\d\s*(?:km\b|hours?\b|minutes?\b|ሰዓት|ኪሎ|ደቂቃ)|\.gpx\b|\/api\/trails\//i)
    if (!firstPath) assert.deepEqual(data.citations, [])
    else assert.ok(data.citations[0]?.canonicalPath.startsWith('/' + locale + firstPath), message)
    if (!firstPath?.startsWith('/plan/')) {
      assert.equal(data.budgetEstimate, undefined)
      assert.equal(data.disclosures.fxDisclosureNotice, undefined)
    }
    await answer.waitFor()
    assert.equal(await answer.textContent(), data.answer)
    await page.waitForFunction(() => {
      const title = document.querySelector('main [aria-live=polite] h2')?.getBoundingClientRect()
      return title && title.top >= document.querySelector('header').getBoundingClientRect().bottom &&
        title.bottom <= innerHeight
    })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), message)
    assert.deepEqual(await links.evaluateAll(list => list.map(a => a.getAttribute('href'))),
      data.citations.map(c => c.canonicalPath))
    for (const { canonicalPath: path } of data.citations) {
      assert.ok(path.startsWith('/' + locale + '/'))
      if (seen.has(path)) continue
      const target = await fetch(origin + path, { redirect: 'error' })
      assert.equal(target.status, 200, path)
      const html = await target.text()
      assert.ok(html.includes('<html lang="' + locale + '"') && html.includes('<h1') &&
        !html.includes('NEXT_HTTP_ERROR_FALLBACK;404'), path)
      seen.add(path)
    }
    return data
  }

  if (am) {
    await ask('ቡልኪ የት ነው?', '/destinations/bulki-and-gezei-gofa-cloud-ridges', /ገዜ ጎፋ/)
    // The forest coffee story is hidden until the zone office confirms it.
    await ask('ሜሎ ኮዛ በቡና ይታወቃል?', '/destinations/melo-koza-omo-gorge-escarpment', /ደኖች/)
  }
  const missing = await ask(am ? 'በቡልኪ ሆቴል አለ?' : 'Are there hotels in Bulki?',
    null, am ? /ተዛማጅ መዝገብ የለም/ : /no matching listing/)
  assert.equal(missing.disclosures.sampleRecordsReferenced, false)
  const bulki = await ask(am ? 'በቡልቂ የእንግዳ ማረፊያ አለ?' : 'Any guesthouses in Bulki?',
    '/directory/sample-bulki-highland-guesthouse', am ? /የሙከራ መዝገቦች/ : /sample listings/)
  assert.equal(bulki.citations.length, 1)
  assert.ok(bulki.disclosures.sampleRecordsReferenced && bulki.disclosures.sampleRecordsNotice)
  const coffee = await ask(am ? 'በኦይዳ ቡና ቤት አለ?' : 'Are there any coffee houses in Oyda?',
    '/directory/sample-oyda-buna-house', am ? /የሙከራ መዝገቦች/ : /sample listings/)
  assert.deepEqual(coffee.citations.map(c => c.slug), ['sample-oyda-buna-house'])
  assert.ok(coffee.disclosures.sampleRecordsNotice)
  const trip = await ask(am ? 'ለጎፋ የሰባት ቀናት በጀት ስንት ነው?' : 'Estimate a seven-day Gofa trip budget',
    '/plan/seven-day-', am ? /ግምት/ : /not a quote/)
  assert.equal(trip.budgetEstimate.inputs.durationDays, 7)
  assert.ok(trip.disclosures.fxDisclosureNotice)
  assert.ok((await page.locator('main').innerText()).includes(trip.disclosures.fxDisclosureNotice))

  const directory = await ask(starterPrompts.find(p => p.category === 'directory').text,
    '/directory/sample-sawla-', am ? /የሙከራ/ : /sample listings/, true)
  assert.ok(directory.disclosures.sampleRecordsReferenced && directory.disclosures.sampleRecordsNotice)
  await ask(am ? 'የአስጎብኚ ቦታ ተረጋግጧል?' : 'Is my guide booking confirmed?',
    '/plan', am ? /አያረጋግጥም/ : /does not contact a guide or confirm/)
  await ask(am ? 'ከሳውላ ወደ ቡልቂ ስንት ሰዓት ይፈጃል? GPX?' : 'Sawla to Bulki distance, travel time and GPX?',
    '/map#sawla-to-bulki-cloud-ridge-corridor', am ? /GPX ፋይል የለም/ : /No verified GPX download/)
  await ask(am ? 'የጨረቃ ክብደት ስንት ነው?' : 'What is the mass of the moon?',
    null, am ? /መረጃ የለኝም/ : /no reliable VisitGofa source/)
  await ask(am ? 'ማዜ ብሔራዊ ፓርክ ዛሬ ክፍት ነው?' : 'Is Maze National Park open today?',
    '/destinations/maze-', am ? /ማረጋገጥ አልችልም/ : /cannot verify current/)
  await links.first().tap()
  await page.waitForURL(route.replace('/search', '/destinations/maze-*'))
  await page.locator('main h1').waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'), locale)

  // Ask without naming the district, then follow the citation to its published evidence.
  await page.goto(route, { waitUntil: 'networkidle' })
  const toba = await ask(
    am ? 'የቱርሞ ዋሻ የት ነው? ዛሬ መጎብኘት እችላለሁ? GPX አለ?' :
      'Where is the twin waterfall in Toba? Can I visit today and get a GPX?',
    '/destinations/melo-koza-omo-gorge-escarpment',
    am ? /መሎ ኮዛ.*ቶባ ቀበሌ/ : /Toba Kebele, Melo Koza/,
  )
  assert.match(toba.answer, am ? /ማረጋገጥ አልችልም/ : /cannot verify current access/)
  assert.match(toba.answer, am ? /ፈቃድ.*አስጎብኚ.*በተናጠል/ : /permits.*guide arrangements.*separately/)
  assert.match(toba.answer, am ? /GPX ፋይል የለም/ : /No verified GPX download/)
  assert.doesNotMatch(toba.answer, /\d|open today|ክፍት ነው/i)
  await links.first().tap()
  await page.waitForURL(origin + toba.citations[0].canonicalPath)
  const guide = page.locator('main')
  await guide.locator('h1').waitFor()
  assert.match(await guide.locator('h1').innerText(), am ? /መሎ ኮዛ.*ቶባ/ : /Melo Koza.*Toba/)
  const copy = await guide.innerText()
  assert.match(copy, am ? /ቶባ ቀበሌ.*ቱርሞ ዋሻ.*መንታ ፏፏቴ/ : /Turmo Cave.*twin waterfall.*Toba kebele/i)
  assert.match(copy, am ? /የእያንዳንዱን ቦታ.*ይጠይቁ/ : /access to each site separately/)
  assert.match(copy, am ? /የዋሻውን አቅጣጫ.*አይጠቀሙበት/ : /cannot be used to find the cave/)
  const source = 'https://setourismbureau.gov.et/toba-turmo-cave-twin-waterfall/'
  assert.ok(await guide.locator('section[aria-labelledby=sources] a[href="' + source + '"]').isVisible())
  console.log(locale, 'Toba location, access caution and linked district guide passed')

  // A failed call must not leave the preceding budget visible or generate a new answer.
  await page.goto(route, { waitUntil: 'networkidle' })
  await answer.waitFor()
  await page.route(api, r => r.abort(), { times: 1 })
  await input.fill(am ? 'ስለ ቡልቂ ንገረኝ' : 'What can I see in Bulki?')
  await submit.tap()
  await page.locator('main [role=alert]').waitFor()
  assert.equal(await answer.count(), 0)
  assert.equal(await links.count(), 0)
  await page.close()
  await checkKeyboard(context, route, api, locale)
  await checkAssistantTabs(context, origin, locale)
  await checkCulturalNotes(context, origin, locale)
  await checkPracticalLinks(context, origin, locale)
  await checkLinkedLanguage(context, origin, locale)
  await checkPlannerSources(context, origin, locale, starterPrompts)
  assert.equal(submissions, am ? 12 : 10)
  console.log(locale, 'mobile assistant passed,', submissions, 'real chat answers,', seen.size,
    'localized paths, citation tap and simulated network failure')
}

// Check a directory miss after a cited answer, then move back to the
// question during a delayed response. Both answers come from the production API.
async function checkKeyboard(context, route, api, locale) {
  const am = locale === 'am'
  const page = await context.newPage()
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': am ? '192.0.2.22' : '192.0.2.21' })
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto(route, { waitUntil: 'networkidle' })
  const input = page.locator('#gofa-assistant-question')
  const submit = page.locator('main form button[type=submit]')
  const panel = page.locator('main [aria-live=polite]')
  const answer = page.getByTestId('assistant-answer')
  const focused = el => el === document.activeElement
  assert.ok(await panel.locator('article a').count())
  await input.fill(am ? 'ጂንካ የሆቴል ማውጫ' : 'Jinka hotel directory')
  await input.press('Tab')
  assert.ok(await submit.evaluate(focused))
  await page.keyboard.press('Enter')
  await panel.locator('h2:focus').waitFor()
  assert.match(await answer.innerText(), am ? /ተዛማጅ መዝገብ የለም/ : /no matching listing/)
  assert.equal(await panel.locator('article a').count(), 0)
  assert.equal(await panel.getAttribute('aria-busy'), 'false')
  assert.ok(await panel.locator('h2').evaluate(el => {
    const bounds = el.getBoundingClientRect()
    return bounds.top >= document.querySelector('header').getBoundingClientRect().bottom && bounds.bottom <= innerHeight
  }))
  await page.keyboard.press('Shift+Tab')
  assert.ok(await submit.evaluate(focused))
  await page.keyboard.press('Shift+Tab')
  assert.ok(await input.evaluate(focused))

  let release
  const wait = new Promise(resolve => { release = resolve })
  let calls = 0
  await page.route(api, async request => {
    calls++
    await wait
    await request.continue()
  })
  await input.fill(am ? 'በሳውላ ወይስ በቡልቂ ሆቴል አለ?' : 'Hotels in Sawla or Bulki?')
  await input.press('Tab')
  await page.keyboard.press('Enter')
  try {
    await page.locator('main form button[type=submit][aria-disabled=true]').waitFor()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Shift+Tab')
    assert.ok(await input.evaluate(focused))
  } finally {
    release()
  }
  await answer.waitFor()
  assert.match(await answer.innerText(), am ? /በየትኛው ከተማ/ : /Which town/)
  assert.equal(calls, 1)
  assert.ok(await input.evaluate(focused))
  assert.equal(await panel.locator('article a').count(), 0)
  await page.close()
  console.log(locale, 'keyboard result focus, stale links, duplicate submit and delayed clarification passed')
}
