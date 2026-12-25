const assert = require('node:assert/strict')
const checkReflow = require('./reflow.cjs')
const { createHash } = require('node:crypto')
const satelliteSources = require('../../src/data/satellite-sources.json')
const satelliteDerived = require('../../src/data/satellite-derived.json')

// Inspect the public representation, including structured data and API responses.
const unsupported =
  /(?:\d\s*(?:km\b|kilomet(?:re|er)s?\b|hrs?\b|hours?\b|ኪ\.?ሜ|ኪሎ ሜትር|ሰዓት|ደቂቃ)|corridor_measured|distanceFromSawlaKm|stageDistanceKm|estimatedDistanceKm|totalEstimatedDistanceKm|estimatedTravel(?:Window|Duration)|gpxEndpoint|\.gpx\b|\/api\/trails\/)/i

async function read(origin, path) {
  const response = await fetch(origin + path, {
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  })
  assert.equal(response.status, 200, path)
  const body = await response.text()
  assert.equal(
    body.match(unsupported)?.[0],
    undefined,
    path + ' contains an unsupported route claim',
  )
  if (path.startsWith('/api/')) return JSON.parse(body)
  assert.ok(body.includes(`<html lang="${path.split('/')[1]}"`), path)
  assert.ok(body.includes('<h1') && !body.includes('NEXT_HTTP_ERROR_FALLBACK;404'), path)
  return body
}

async function checkPublicRoutes(origin) {
  const { itineraries } = await read(origin, '/api/itineraries')
  assert.deepEqual(
    itineraries.map((item) => item.durationDays),
    [2, 4, 7],
  )
  const trails = new Set(itineraries.flatMap((item) => item.linkedTrailCorridorSlugs))
  assert.equal(trails.size, 4)
  for (const slug of [...trails, 'unknown']) {
    const response = await fetch(origin + '/api/trails/' + slug + '/gpx', {
      redirect: 'manual',
    })
    assert.equal(response.status, 404)
    assert.equal(response.headers.has('content-disposition'), false)
    assert.match(response.headers.get('cache-control'), /no-store/)
    assert.deepEqual(await response.json(), { code: 'NO_VERIFIED_TRACK' })
  }
  const nearby = await read(origin, '/api/nearby')
  assert.equal(nearby.distanceBasis, 'straight_line_between_approximate_pins')
  assert.equal(nearby.results.length, 5)
  assert.ok(nearby.results.every((item) => item.category !== 'history'))
  for (const locale of ['en', 'am']) {
    await read(origin, '/api/practical?locale=' + locale)
    await read(origin, '/api/search?type=trail&locale=' + locale)
    for (const path of [
      '',
      '/map',
      '/plan',
      '/plan/builder',
      '/things-to-do',
      '/news',
      '/about',
      '/contact',
      '/search',
      '/destinations',
      ...itineraries.map((item) => '/plan/' + item.slug),
      ...['nature', 'history', 'experiences', 'adventure', 'culture'].map(
        (c) => '/things-to-do?interest=' + c,
      ),
    ]) {
      await read(origin, '/' + locale + path)
    }
  }
  console.log(
    'Visitor HTTP passed in EN/AM, including three itineraries, five categories, nearby areas and four blocked GPX routes',
  )
}

async function open(page, url) {
  // Place pages carry photos, and next start encodes each image size on its
  // first request, so allow 45 s before the network goes idle.
  // If the page never goes idle, say which requests were still open.
  const pending = new Map()
  const started = (request) => pending.set(request, Date.now())
  const ended = (request) => pending.delete(request)
  page.on('request', started)
  page.on('requestfinished', ended)
  page.on('requestfailed', ended)
  let response
  try {
    response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45_000 })
  } catch (error) {
    for (const [request, at] of pending) {
      console.error(`Still open after ${Date.now() - at} ms: ${request.method()} ${request.resourceType()} ${request.url()}`)
    }
    throw error
  } finally {
    page.off('request', started)
    page.off('requestfinished', ended)
    page.off('requestfailed', ended)
  }
  assert.equal(response.status(), 200, url)
  assert.equal(
    await page.locator('html').getAttribute('lang'),
    new URL(url).pathname.split('/')[1],
  )
  assert.equal(await page.locator('main a[download],main a[href*="/gpx"]').count(), 0)
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'Overflow at ' + url,
  )
}

async function snapshot(page) {
  return page.locator('#planner').evaluate((planner) => ({
    selected: [...planner.querySelectorAll('button[aria-pressed=true]')].map(
      (b) => b.textContent,
    ),
    stops: [...planner.querySelectorAll('ol li')].map((item) => item.textContent),
    stages: [...planner.querySelectorAll('article h4')].map((h) => h.textContent),
    budget: planner.querySelector('div[aria-live=polite]').textContent,
    values: [...planner.querySelectorAll('input,select')].map((el) =>
      el.type === 'checkbox' ? el.checked : el.value,
    ),
  }))
}

async function checkVisitorTools(context, origin, locale, labels) {
  const page = await context.newPage()
  const root = origin + '/' + locale
  const plan = root + '/plan/builder'
  const t = labels.Plan
  await open(page, root + '/destinations')
  const guides = await page
    .locator('main a[href*="/destinations/"]')
    .evaluateAll((links) => links.map((link) => link.href))
  assert.equal(new Set(guides).size, 15)
  // The royal hilltop has no clear satellite crop, and the places added from
  // the zone's own posts have none either.
  const withoutSatellite = [
    'royal-hilltop',
    'kawucha-protected-forest',
    'womba-waterfall',
    'sirso-protected-forest',
    'silo-protected-forest',
    'omo-river-demba-gofa',
    'gelta-st-michael-church',
    'uba-debre-tsehay-museum',
    'kintti-shallo-rock',
    'dubdube-waterfall',
  ]
  let photos = 0
  let zonePhotos = 0
  let cardPhotos = 0
  for (const url of new Set(guides)) {
    await open(page, url)
    assert.ok((await page.locator('main h1').innerText()).length > 0)
    assert.ok(
      (await page.locator('section[aria-labelledby=sources] a[href^="https://"]').count()) > 0,
    )
    assert.match(
      await page.locator('section[aria-labelledby=sources] h2#sources time').innerText(),
      /^\d{4}-\d\d-\d\d$/,
    )
    // Photos from the Tourism Department's posts: each one loads, has alt
    // text, and is credited with its date and a link to the original post.
    const zoneFigures = page.locator('main figure[data-photo]')
    for (let i = 0; i < (await zoneFigures.count()); i++) {
      const zoneFigure = zoneFigures.nth(i)
      await zoneFigure.scrollIntoViewIfNeeded()
      const img = zoneFigure.locator('img')
      await img.evaluate((el) => el.decode())
      assert.ok(await img.evaluate((el) => el.naturalWidth > 0 && el.alt.length > 10), url)
      const postLink = zoneFigure.locator('figcaption a')
      assert.match(
        await postLink.getAttribute('href'),
        /^https:\/\/www\.facebook\.com\/story\.php\?story_fbid=\d+&id=61587528870161$/,
      )
      assert.match(await zoneFigure.locator('figcaption time').getAttribute('datetime'), /^\d{4}-\d\d-\d\d$/)
      // Cards for nearby places carry those places' main photos, credited
      // the same way; count them apart from the page's own photos.
      if (await zoneFigure.evaluate((el) => !!el.closest('article'))) cardPhotos++
      else zonePhotos++
    }
    const figure = page.locator('main figure[data-satellite]')
    if (withoutSatellite.some((slug) => url.includes(slug))) {
      assert.equal(await figure.count(), 0)
      continue
    }
    await figure.scrollIntoViewIfNeeded()
    const photo = figure.locator('img')
    const src = await photo.getAttribute('src')
    const source = satelliteSources[src]
    assert.ok(source, 'Missing crop provenance for ' + src)
    assert.equal(url, root + '/destinations/' + source.destination)
    assert.match(src, /^\/destinations\/[a-z]+\.webp$/)
    const response = await fetch(origin + src, { redirect: 'error' })
    assert.equal(response.status, 200)
    const bytes = Buffer.from(await response.arrayBuffer())
    assert.equal(createHash('sha256').update(bytes).digest('hex'), source.webpSha256, src)
    const time = figure.locator('figcaption time')
    assert.equal(await time.getAttribute('datetime'), source.acquiredAt)
    assert.equal(await time.innerText(), source.acquiredAt.slice(0, 19).replace('T', ' ') + ' UTC')
    const catalog = figure.locator('a:has(time)')
    assert.equal(await catalog.getAttribute('href'), source.catalog)
    assert.ok((await catalog.innerText()).includes(source.platform))
    assert.equal(await figure.locator('a[lang=en]').getAttribute('href'),
      'https://dataspace.copernicus.eu/terms-and-conditions')
    assert.ok((await figure.innerText()).includes('Contains modified Copernicus Sentinel data ' + source.acquiredAt.slice(0, 4)))
    // The phone gets one of the recorded smaller copies or the original,
    // each 16:9, and every copy offered in srcset matches its recorded hash.
    await photo.evaluate((img) => img.decode())
    const shown = await photo.evaluate((img) => ({
      current: new URL(img.currentSrc).pathname, width: img.naturalWidth, height: img.naturalHeight, alt: img.alt,
    }))
    const variants = satelliteDerived[src]
    const offered = new Map([[src, { width: 960, height: 540 }], ...variants.map((v) => [v.src, v])])
    assert.ok(offered.has(shown.current), 'Unrecorded satellite file shown: ' + shown.current)
    // With srcset, naturalWidth is scaled to the chosen size, so check the shape.
    assert.ok(shown.width > 0 && Math.abs(shown.width / shown.height - 16 / 9) < 0.02, shown.current)
    assert.ok(shown.alt.length > 5)
    const srcsets = await figure.locator('source').evaluateAll((els) => els.map((el) => el.getAttribute('srcset')))
    const listed = srcsets.flatMap((set) => set.split(',').map((entry) => entry.trim().split(' ')[0]))
    assert.deepEqual([...new Set(listed)].sort(), [...offered.keys()].sort())
    for (const variant of variants) {
      const copy = Buffer.from(await (await fetch(origin + variant.src, { redirect: 'error' })).arrayBuffer())
      assert.equal(createHash('sha256').update(copy).digest('hex'), variant.sha256, variant.src)
    }
    assert.match(await figure.innerText(), /Contains modified Copernicus Sentinel data 2025/)
    assert.ok((await figure.innerText()).includes(labels.Destination.satellite))
    assert.equal(await figure.locator('a[href^="https://"]').count(), 2)
    // At 200% text size, long headings used to push captions outside a
    // 320px viewport. Keep the usual mobile checks at their original size.
    const viewport = page.viewportSize()
    await page.setViewportSize({ width: 320, height: 640 })
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
    await page.evaluate(() => document.fonts.ready.then(() => true))
    assert.ok(await figure.locator('figcaption').evaluate(caption => {
      const rect = caption.getBoundingClientRect()
      return rect.left >= 0 && rect.right <= 320 && caption.scrollWidth <= caption.clientWidth &&
        document.documentElement.scrollWidth <= 320 &&
        getComputedStyle(document.querySelector('header')).position === 'relative'
    }), 'Enlarged text obscures the source or overflows at ' + url)
    await page.evaluate(() => { document.documentElement.style.removeProperty('font-size') })
    await page.setViewportSize(viewport)
    photos++
  }
  assert.equal(photos, 5)
  assert.equal(zonePhotos, 44)
  assert.ok(cardPhotos > 0, 'Nearby place cards should show credited photos')
  console.log(
    locale,
    'fifteen sourced destination guides, five decoded satellite views and 44 credited zone photos with source links and times on mobile',
  )

  // Gofa in pictures: the same 44 photos, each credited with its post date and
  // a link to the post, in one section per place that links to the place.
  await open(page, root + '/gallery')
  const galleryFigures = page.locator('main figure[data-photo]')
  assert.equal(await galleryFigures.count(), 44)
  const galleryIds = new Set()
  for (let i = 0; i < 44; i++) {
    const figure = galleryFigures.nth(i)
    galleryIds.add(await figure.getAttribute('data-photo'))
    assert.ok((await figure.locator('img').getAttribute('alt')).length > 10)
    assert.match(
      await figure.locator('figcaption a').getAttribute('href'),
      /^https:\/\/www\.facebook\.com\/story\.php\?story_fbid=\d+&id=61587528870161$/,
    )
    assert.match(await figure.locator('figcaption time').getAttribute('datetime'), /^\d{4}-\d\d-\d\d$/)
  }
  assert.equal(galleryIds.size, 44)
  const galleryPlaces = await page
    .locator('main section[id] a[href*="/destinations/"]')
    .evaluateAll((links) => links.map((link) => link.href))
  assert.ok(galleryPlaces.length >= 12 && galleryPlaces.every((href) => guides.includes(href)))
  // The last photo loads once it is scrolled to. Later sections are laid out
  // only near the screen (content-visibility), and decode() can reject for a
  // lazy image whose fetch hasn't started yet, so wait for the image itself.
  const lastFigure = galleryFigures.nth(43)
  await lastFigure.scrollIntoViewIfNeeded()
  const lastImage = await lastFigure.locator('img').elementHandle()
  await page.waitForFunction((img) => img.complete && img.naturalWidth > 0, lastImage, { timeout: 15000 })
  console.log(locale, 'Gofa in pictures shows the 44 credited photos, grouped under links to their places')

  // Culture and heritage: six sections and five guides; every photo credited with its post's
  // date and a link to the post; every guide link opens one of the guides.
  await open(page, root + '/culture')
  assert.equal(await page.locator('main section[aria-labelledby] > h2').count(), 6)
  const cultureFigures = page.locator('main figure[data-photo]')
  assert.ok((await cultureFigures.count()) >= 3)
  for (let i = 0; i < (await cultureFigures.count()); i++) {
    const figure = cultureFigures.nth(i)
    await figure.scrollIntoViewIfNeeded()
    assert.ok((await figure.locator('img').getAttribute('alt')).length > 10)
    assert.match(
      await figure.locator('figcaption a').getAttribute('href'),
      /^https:\/\/www\.facebook\.com\/story\.php\?story_fbid=\d+&id=61587528870161$/,
    )
    assert.match(await figure.locator('figcaption time').getAttribute('datetime'), /^\d{4}-\d\d-\d\d$/)
  }
  const cultureGuides = await page
    .locator('main a[href*="/destinations/"]')
    .evaluateAll((links) => links.map((link) => link.href))
  assert.equal(cultureGuides.length, 5)
  assert.ok(cultureGuides.every((href) => guides.includes(href)), 'Culture links a guide that does not exist')
  assert.ok((await page.locator('main a[href*="/stories/"]').count()) >= 1)
  console.log(locale, 'Culture and heritage links five guides and a story, with credited photos')

  // Gofa month by month: twelve months, the Masqala note in October with its
  // dated source post, and every photo credited with its post and date.
  await open(page, root + '/plan/when-to-go')
  assert.equal(await page.locator('main ol > li h2').count(), 12)
  const october = page.locator('main li#month-10')
  assert.match(
    await october.locator('a[href*="facebook.com/story.php"]').first().getAttribute('href'),
    /^https:\/\/www\.facebook\.com\/story\.php\?story_fbid=\d+&id=61587528870161$/,
  )
  assert.equal(await october.locator('time').first().getAttribute('datetime'), '2026-10-01')
  const monthFigures = page.locator('main figure[data-photo]')
  assert.ok((await monthFigures.count()) >= 9)
  for (let i = 0; i < (await monthFigures.count()); i++) {
    const figure = monthFigures.nth(i)
    assert.ok((await figure.locator('img').getAttribute('alt')).length > 10)
    assert.match(
      await figure.locator('figcaption a').getAttribute('href'),
      /^https:\/\/www\.facebook\.com\/story\.php\?story_fbid=\d+&id=61587528870161$/,
    )
    assert.match(await figure.locator('figcaption time').getAttribute('datetime'), /^\d{4}-\d\d-\d\d$/)
  }
  console.log(locale, 'Gofa month by month shows twelve months, the sourced Masqala note and credited photos')

  // Gofa by area: every guide listed once under the woreda its guide names,
  // map links only for places with a checked map point, photos credited.
  await open(page, root + '/areas')
  const areaGuides = await page
    .locator('main section h3 a[href*="/destinations/"]')
    .evaluateAll((links) => links.map((link) => link.href))
  assert.equal(areaGuides.length, 15)
  assert.deepEqual([...areaGuides].sort(), [...new Set(guides)].sort())
  const mapLinks = await page
    .locator('main a[href*="/map?place="]')
    .evaluateAll((links) => links.map((link) => new URL(link.href).searchParams.get('place')))
  assert.equal(mapLinks.length, 5)
  const areaFigures = page.locator('main figure[data-photo]')
  assert.ok((await areaFigures.count()) >= 8)
  for (let i = 0; i < (await areaFigures.count()); i++) {
    const figure = areaFigures.nth(i)
    assert.ok((await figure.locator('img').getAttribute('alt')).length > 10)
    assert.match(
      await figure.locator('figcaption a').getAttribute('href'),
      /^https:\/\/www\.facebook\.com\/story\.php\?story_fbid=\d+&id=61587528870161$/,
    )
  }
  console.log(locale, 'Gofa by area lists the fifteen guides under their woredas, with five map links and credited photos')

  // Travel with care: eight promise lines, each linking back to a travel tip
  // topic, and a credited photo.
  await open(page, root + '/plan/travel-with-care')
  const promiseItems = page.locator('main ol > li')
  assert.equal(await promiseItems.count(), 8)
  const promiseSources = await page
    .locator('main ol > li a[href*="/plan?topic="]')
    .evaluateAll((links) => links.map((link) => new URL(link.href).searchParams.get('topic')))
  assert.equal(promiseSources.length, 8)
  assert.ok(promiseSources.every(Boolean))
  const promiseFigure = page.locator('main figure[data-photo]')
  assert.equal(await promiseFigure.count(), 1)
  assert.match(
    await promiseFigure.locator('figcaption a').getAttribute('href'),
    /^https:\/\/www\.facebook\.com\/story\.php\?story_fbid=\d+&id=61587528870161$/,
  )
  console.log(locale, 'Travel with care lists eight promises from the travel tips, with a credited photo')

  // Follow the zone: the footer on every page and the homepage link to the five
  // confirmed zone pages, the Tourism Department's (every photo's credit) first.
  const officialPages = [
    'https://www.facebook.com/profile.php?id=61587528870161',
    'https://www.facebook.com/gofazonecommunicationaffairs',
    'https://www.facebook.com/gofatelevision',
    'https://youtube.com/@gofatv',
    'https://youtube.com/@gofazoneadminstration',
  ]
  for (const path of ['', '/areas']) {
    await open(page, root + path)
    const footerLinks = await page
      .locator('footer a[data-official-page]')
      .evaluateAll((links) => links.map((link) => link.href))
    assert.deepEqual(footerLinks, officialPages)
  }
  await open(page, root)
  assert.deepEqual(
    await page.locator('main a[data-official-page]').evaluateAll((links) => links.map((link) => link.href)),
    officialPages,
  )
  console.log(locale, 'Follow the zone links to the five confirmed zone pages, in the footer and on the homepage')

  // My trip sheet: a place saved on its page shows on the sheet, kept only in
  // this browser, and can be removed again.
  await open(page, root + '/plan/saved')
  await page.locator('[data-saved-empty]').waitFor()
  const savedSlug = new URL(guides[0]).pathname.split('/').pop()
  await open(page, guides[0])
  const saveButton = page.locator(`button[data-save-place="${savedSlug}"]`)
  await saveButton.waitFor()
  await page.waitForFunction((slug) => !document.querySelector(`button[data-save-place="${slug}"]`).disabled, savedSlug)
  await saveButton.click()
  assert.equal(await saveButton.getAttribute('aria-pressed'), 'true')
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('visitgofa:saved-places'))), [savedSlug])
  await open(page, root + '/plan/saved')
  const savedItem = page.locator(`li[data-saved-place="${savedSlug}"]`)
  await savedItem.waitFor()
  assert.equal(await page.locator('li[data-saved-place]').count(), 1)
  assert.ok((await savedItem.locator(`a[href$="/destinations/${savedSlug}"]`).count()) >= 1)
  await savedItem.locator('button').click()
  await page.locator('[data-saved-empty]').waitFor()
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('visitgofa:saved-places'))), [])
  console.log(locale, 'My trip sheet keeps a saved place in this browser and removes it again')

  // Capture the share intent without invoking any native application or external service.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async ({ url }) => {
        window.sharedPlan = url
      },
    })
  })
  await open(page, plan)
  const planner = page.locator('#planner')
  const share = planner.getByRole('button', { name: t.shareBtn })
  const guide = planner.getByRole('checkbox')
  const selections = planner.locator('section').nth(1).locator('button[aria-pressed]')
  const party = planner.locator('#budget-party-size')
  const days = planner.locator('#budget-duration-days')
  const tier = planner.locator('#budget-comfort-tier')
  const transport = planner.locator('#budget-transport-mode')
  let link
  for (const [name, mode, duration] of [
    [t.routeTwoDay, 'two_day', 2],
    [t.routeFourDay, 'four_day', 4],
    [t.routeSevenDay, 'seven_day', 7],
    [t.routeCustom, 'custom', 5],
  ]) {
    await planner.getByRole('button', { name, exact: true }).tap()
    if (mode === 'custom') {
      await days.fill(String(duration))
      // Remove Sawla, add Maze, then re-add Sawla last. Keep just the wildlife interest.
      for (const index of [0, 2, 0, 6, 7, 8, 10]) await selections.nth(index).tap()
    }
    await party.fill('6')
    await tier.selectOption('premium')
    await transport.selectOption('regional_and_walk')
    await guide.uncheck()
    const before = await snapshot(page)
    assert.deepEqual(before.values, [
      String(duration),
      '6',
      'premium',
      'regional_and_walk',
      false,
    ])
    assert.equal(before.stages.length, duration)
    await checkReflow(page, planner)
    await share.tap()
    link = new URL(await page.evaluate(() => window.sharedPlan))
    assert.equal(link.origin + link.pathname, plan)
    assert.equal(link.hash, '#planner')
    assert.equal(link.searchParams.get('mode'), mode)
    if (mode === 'custom') {
      assert.equal(link.searchParams.get('activities'), 'maze_wildlife')
      assert.deepEqual(
        link.searchParams
          .get('stops')
          .split(',')
          .map((s) => s.split('-')[0]),
        ['bulki', 'oyda', 'maze', 'sawla'],
      )
    }
    await open(page, link.href)
    assert.deepEqual(await snapshot(page), before)
    await share.tap()
    assert.equal(await page.evaluate(() => window.sharedPlan), link.href)
  }

  const other = locale === 'en' ? 'am' : 'en'
  await page
    .getByRole('link', { name: locale === 'en' ? 'Switch to Amharic' : 'Switch to English' })
    .tap()
  await page.waitForURL(origin + '/' + other + '/plan/builder' + link.search + link.hash)
  assert.deepEqual((await snapshot(page)).values, [
    '5',
    '6',
    'premium',
    'regional_and_walk',
    false,
  ])

  link.searchParams.set('activities', '')
  link.searchParams.set('extra', 'private-example')
  await open(page, link.href)
  assert.equal(await planner.locator('[role=alert]').count(), 0)
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async () => {
        throw new DOMException('Cancelled', 'AbortError')
      },
    })
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value) => {
          window.copiedPlan = value
        },
      },
    })
  })
  await share.tap()
  assert.equal(await page.evaluate(() => window.copiedPlan), undefined)
  await page.evaluate(() => Object.defineProperty(navigator, 'share', { value: undefined }))
  await share.tap()
  const copied = await page.evaluate(() => window.copiedPlan)
  assert.equal(new URL(copied).searchParams.has('extra'), false)
  await open(page, copied)
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'share', { value: undefined })
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await share.tap()
  const manual = new URL(await planner.locator('input[type=url]').inputValue())
  assert.equal(manual.href, copied)
  assert.equal(manual.searchParams.get('activities'), '')
  assert.equal(manual.searchParams.has('extra'), false)

  for (const [name, value] of [
    ['v', '2'],
    ['days', '999999999'],
    ['party', '1.5'],
    ['mode', 'seven_day'],
    ['transport', 'bogus'],
    ['activities', 'invalid'],
    ['guide', 'yes'],
    ['stops', ''],
    ['tier', 'premium'],
  ]) {
    const bad = new URL(manual)
    if (name === 'tier') bad.searchParams.append(name, value)
    else bad.searchParams.set(name, value)
    const html = await read(origin, bad.pathname + bad.search)
    assert.ok(
      html.includes('role="alert"') && html.includes(t.invalidLink),
      'Missing rejection for ' + name,
    )
  }
  await page.close()
  console.log(
    locale,
    'all four planner modes reopened, ordered stops and budget matched, language switch, manual copy and invalid links passed',
  )
}

module.exports = { checkPublicRoutes, checkVisitorTools }

// Run after the outage tests so the sample data cannot mask extra visitor rows.
module.exports.checkVisitorSeed = async function checkVisitorSeed(query) {
  const { execFileSync } = require('node:child_process')
  const { writeFileSync, unlinkSync } = require('node:fs')
  // Same temporary ESM scope as the checked-in migration loader.
  writeFileSync('src/package.json', '{"type":"module"}\n', { flag: 'wx' })
  try {
    for (let pass = 0; pass < 2; pass++) {
      execFileSync(process.execPath, ['--import', 'tsx', 'src/seed/seed-gofa.ts'], {
        stdio: 'inherit',
      })
    }
  } finally {
    unlinkSync('src/package.json')
  }
  const [counts] = await query(`
    SELECT
      (SELECT count(*)::int FROM events WHERE _status = 'published') AS scheduled,
      (SELECT count(*)::int FROM destinations) AS guides,
      (SELECT count(*)::int FROM destinations WHERE latitude IS NOT NULL AND longitude IS NOT NULL) AS pins,
      (SELECT count(*)::int FROM destinations WHERE distance_from_sawla_km IS NOT NULL) AS distances,
      (SELECT count(*)::int FROM itineraries WHERE total_estimated_distance_km IS NULL) AS plans,
      (SELECT count(*)::int FROM itineraries_daily_stages WHERE stage_distance_km IS NULL
        AND distance_provenance = 'planning_estimate') AS stages,
      (SELECT count(*)::int FROM itineraries_daily_stages_locales WHERE estimated_travel_duration IS NOT NULL) AS durations,
      (SELECT count(*)::int FROM guide_booking_requests r JOIN audit_logs a ON a.target_document_slug = r.reference_code
        WHERE r.reference_code = 'VG-GUIDE-SAMPLE-001' AND r.booking_status = 'unconfirmed_request'
        AND r.integration_decision_note = 'local_demo_only_no_external_handoff') AS sample
  `)
  assert.deepEqual(counts, {
    scheduled: 0,
    // Thirteen places; the seven added from the zone's posts have no map pin yet.
    guides: 15,
    pins: 5,
    distances: 0,
    plans: 3,
    stages: 13,
    durations: 0,
    sample: 1,
  })
  console.log(
    'Repeat seed passed, zero published schedules, unknown measurements stayed blank and one unconfirmed sample matched one audit',
  )
}
