const assert = require('node:assert/strict')

// Use the real production API. The planner and Search must use the same sources.
module.exports = async function checkPlannerSources(context, origin, locale, starterPrompts) {
  const am = locale === 'am'
  const { Assistant } = require('../../messages/' + locale + '.json')
  const headers = { 'x-forwarded-for': am ? '192.0.2.62' : '192.0.2.61' }
  const api = origin + '/api/chat'
  const route = origin + '/' + locale + '/search'
  const page = await context.newPage()
  await page.setExtraHTTPHeaders(headers)
  await page.setViewportSize({ width: 390, height: 844 })
  const rain = 'heavy_rains_caution'
  const jinka = 'jinka-to-sawla-maze'
  const cases = [
    [rain, am ? 'በጎፋ የክረምት ወቅት እንዴት ነው?' : 'What is the rainy season in Gofa like?'],
    ['dry_highland_peak', am ? 'በጎፋ የበጋ ወቅት' : 'Dry season in Gofa'],
    ['green_harvest_shoulder', am ? 'በጎፋ የበልግ ወቅት' : 'Gofa shoulder season'],
    ['arba-minch-to-sawla', am ? 'ከአርባ ምንጭ ወደ ሳውላ' : 'Arba Minch to Sawla'],
    ['wolaita-sodo-to-sawla', am ? 'ከወላይታ ሶዶ ወደ ሳውላ' : 'Wolaita Sodo to Sawla'],
    [jinka, am ? 'ከጂንካ ወደ ሳውላ' : 'Jinka to Sawla'],
  ]
  const citations = []
  async function follow(link, hit) {
    assert.equal(await link.getAttribute('href'), hit.canonicalPath)
    await link.tap()
    await page.waitForURL(origin + hit.canonicalPath)
    await page.waitForFunction(({ slug, disclosure }) => {
      const card = document.getElementById(slug)
      if (!card || document.activeElement !== card) return false
      const header = document.querySelector('header').getBoundingClientRect()
      const title = card.querySelector('h3').getBoundingClientRect()
      const notice = [...card.querySelectorAll('p')].find(p => p.innerText === disclosure)
      const rect = notice?.getBoundingClientRect()
      return rect && title.top >= header.bottom && title.bottom <= innerHeight &&
        rect.top >= header.bottom && rect.bottom <= innerHeight
    }, hit)
  }

  async function ask(message) {
    const reply = await fetch(api, {
      method: 'POST', headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ message, locale, durationDays: 4 }),
    })
    assert.equal(reply.status, 200)
    return reply.json()
  }

  // The month ጥር also occurs inside ቁጥር (number). May can be a verb.
  const control = await ask(am ? 'የሳውላ ስልክ ቁጥር' : 'May I visit Sawla?')
  assert.deepEqual(control.citations.map(c => c.slug), ['sawla-highland-skyline-and-market'])

  const starter = starterPrompts.find(p => p.id === 'prompt-seasonal-gateway-access')
  const overview = await ask(starter.text)
  assert.deepEqual(overview.citations.map(c => c.slug).sort(),
    cases.map(([slug]) => slug).filter(slug => slug !== jinka).sort())
  assert.equal(overview.budgetEstimate, undefined)
  const foreign = am ? 'በለንደን የክረምት ወቅት መቼ ነው?' : 'When is the rainy season in London?'
  const outside = await ask(foreign)
  assert.deepEqual(outside.citations, [])
  assert.equal(outside.budgetEstimate, undefined)

  async function search(q) {
    const response = await fetch(origin + '/api/search?' + new URLSearchParams({ locale, q }))
    assert.equal(response.status, 200)
    return (await response.json()).results
  }
  assert.deepEqual((await search(foreign)).map(r => r.slug), [])
  assert.deepEqual((await search(am ? 'በጎፋ በጥር' : 'May in Gofa')).map(r => r.slug),
    [am ? 'dry_highland_peak' : 'green_harvest_shoulder'])

  for (const [slug, message] of cases) {
    const path = '/' + locale + '/plan/builder#' + slug
    const results = await search(message)
    assert.deepEqual(results.map(r => r.slug), [slug], message)
    const [hit] = results
    assert.equal(hit.canonicalPath, path)
    assert.equal(hit.recordType, 'planning_estimate')
    assert.equal(hit.verificationStatus, 'illustrative_only')
    assert.match(hit.disclosure, am ? /ያረጋግጡ/ : /check|confirm/i)
    citations.push(hit)

    let data
    if (slug === rain) {
      await page.goto(route, { waitUntil: 'networkidle' })
      await page.locator('#gofa-assistant-question').fill(message)
      const pending = page.waitForResponse(r => r.url() === api && r.request().method() === 'POST')
      await page.locator('main form button[type=submit]').tap()
      const reply = await pending
      assert.equal(reply.status(), 200)
      data = await reply.json()
      await page.waitForFunction(text =>
        document.querySelector('[data-testid=assistant-answer]')?.textContent === text, data.answer)
      await follow(page.locator('main [aria-live=polite] article a'), hit)
    } else {
      data = await ask(message)
    }
    assert.deepEqual(data.citations.map(c => c.canonicalPath), [path], message)
    assert.ok(data.answer.includes(hit.summary))
    assert.match(data.answer, am ? /ወቅታዊ መረጃውን ማረጋገጥ አልችልም/ : /cannot verify current details/)
    assert.doesNotMatch(data.answer, /Gazze|Maskala|ጋዜ|መስቀል|\d\s*(?:km|hours?|minutes?|ኪሎ|ሰዓት|ደቂቃ)|\.gpx/i)
    assert.equal(data.budgetEstimate, undefined)
    assert.equal(data.disclosures.estimatesReferenced, true)

    if (slug === jinka) {
      await page.goto(route, { waitUntil: 'networkidle' })
      await page.getByRole('tab', { name: Assistant.tabSearch }).tap()
      const panel = page.getByRole('tabpanel')
      await panel.getByRole('searchbox').fill(message)
      await panel.getByText(hit.disclosure, { exact: true }).waitFor()
      await follow(panel.locator('article a'), hit)
    }
  }
  for (const hit of citations) {
    assert.equal((await search(hit.title))[0]?.slug, hit.slug)
    const card = page.locator('#' + hit.slug)
    const heading = await card.locator('h3').innerText()
    assert.ok(hit.title.includes(heading) && heading.length)
    assert.ok((await card.innerText()).includes(hit.summary))
    assert.ok(await card.getByText(hit.disclosure, { exact: true }).isVisible())
  }
  await page.close()
  console.log(locale, 'six planner sources, localized cautions, seasonal chat and gateway Search navigation passed')
}
