const assert = require('node:assert/strict')
const { setTimeout: delay } = require('node:timers/promises')
const style = 'https://tiles.openfreemap.org/styles/liberty'

// The page opens on a drawn map of the places. Check it, then open the full map.
async function openFullMap(page, labels, { checkPreview = false, styleRequested } = {}) {
  const preview = page.locator('[data-map-preview]')
  await preview.waitFor()
  if (checkPreview) {
    const pins = preview.locator('[data-preview-pin]')
    assert.equal(await pins.count(), 5)
    assert.equal(await page.locator('.maplibregl-canvas').count(), 0, 'full map loaded before it was asked for')
    assert.equal(styleRequested(), false, 'map style requested before the full map was asked for')
    assert.equal(await page.getByRole('checkbox').count(), 0, 'map layer toggles shown with the drawn map')
    // A pin on the drawing selects its place, like the list below.
    const second = pins.nth(1)
    const name = await second.getAttribute('aria-label')
    await second.tap()
    assert.equal(await second.getAttribute('aria-pressed'), 'true')
    await page.locator('aside h2').filter({ hasText: name }).waitFor()
    await pins.first().tap()
    assert.equal(await pins.first().getAttribute('aria-pressed'), 'true')
    assert.equal(await preview.evaluate(el => el.scrollWidth <= el.clientWidth), true, 'drawn map overflows')
    console.log(page.url(), 'drawn map first: 5 pins select places, no map library or style until asked')
  }
  await page.getByRole('button', { name: labels.openFullMap, exact: true }).tap()
  assert.equal(await preview.count(), 0)
}

// MapLibre normally jumps instead of animating when reduced motion is enabled.
// Measure the destination immediately on activation, without waiting for a flight.
async function checkReducedMotion(page, picker, maze) {
  const first = picker.getByRole('button').first()
  const sawla = page.locator('.gofa-map-pin').first()
  const centered = pin => pin.evaluate(el => {
    const map = el.closest('.maplibregl-map').getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    return Math.abs(rect.left + rect.width / 2 - map.left - map.width / 2) < 2 &&
      Math.abs(rect.top + rect.height / 2 - map.top - map.height / 2) < 2
  })
  await first.tap()
  assert.ok(await centered(sawla), 'Text picker animated despite reduced motion')
  assert.equal(await centered(maze), false)
  await maze.evaluate(el => el.click())
  assert.ok(await centered(maze), 'Pin animated despite reduced motion')

  // Pan away, then Tab through both marker types without changing the selection.
  const canvas = page.locator('.maplibregl-canvas')
  await canvas.focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await centered(maze), false)
  const markers = page.locator('.gofa-map-pin, .gofa-business-pin')
  const count = await markers.count()
  const seen = new Set()
  for (let i = 0; i < count; i++) {
    await page.keyboard.press('Tab')
    const name = await page.evaluate(() => {
      const el = document.activeElement
      if (!el.matches('.gofa-map-pin, .gofa-business-pin')) return null
      const container = el.closest('.maplibregl-map')
      if (container.scrollLeft || container.scrollTop) return null
      const map = container.getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      if (rect.left < map.left || rect.right > map.right ||
          rect.top < map.top || rect.bottom > map.bottom) return null
      if (document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) !== el) return null
      return el.getAttribute('aria-label')
    })
    assert.ok(name, 'Keyboard focus left the visible map at marker ' + i)
    seen.add(name)
  }
  assert.equal(seen.size, count)
  assert.equal(await maze.getAttribute('aria-pressed'), 'true')
  assert.ok(await first.isVisible())
  console.log(page.url(), 'reduced motion and visible Tab focus passed for', count, 'pins after pan')
}

// Exercise the real MapLibre renderer without depending on a public tile server.
// Only the style and tiles are fixtures. The page, WebGL, controls and pins are real.
async function checkRenderedMap(page, url, labels, failOneTile = false) {
  // Exercise the second pass with the OS motion preference enabled.
  if (failOneTile) await page.emulateMedia({ reducedMotion: 'reduce' })
  const tile = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#2563eb'
    ctx.fillRect(0, 0, 256, 256)
    return canvas.toDataURL().split(',')[1]
  })
  const levels = new Set()
  let failedTiles = 0
  let styleRequested = false
  await page.route(style, route => (styleRequested = true, route.fulfill({
    headers: { 'access-control-allow-origin': '*' },
    json: {
      version: 8,
      sources: { fixture: { type: 'raster', tileSize: 256, tiles: [url.origin + '/tiles/{z}/{x}/{y}.png'] } },
      layers: [{ id: 'base', type: 'raster', source: 'fixture' }],
    },
  })))
  await page.route('**/tiles/*/*/*.png', route => {
    levels.add(Number(new URL(route.request().url()).pathname.split('/')[2]))
    if (failOneTile && !failedTiles) {
      failedTiles++
      return route.fulfill({ status: 503, body: 'Tile unavailable' })
    }
    return route.fulfill({ contentType: 'image/png', body: Buffer.from(tile, 'base64') })
  })

  const response = await page.goto(url.href)
  assert.equal(response.status(), 200)
  assert.equal(page.url(), url.href)
  assert.equal(await page.locator('main h1').textContent(), labels.heading)
  await page.getByTestId('map-viewport').scrollIntoViewIfNeeded()
  await openFullMap(page, labels, { checkPreview: !failOneTile, styleRequested: () => styleRequested })
  const map = page.locator('.maplibregl-canvas')
  await map.waitFor()
  await map.scrollIntoViewIfNeeded()
  console.log(url.pathname, 'localized page and MapLibre canvas loaded')

  // Verify pixels in the rendered viewport, not just an HTTP request for a tile.
  let rendered = false
  for (let attempt = 0; attempt < 20 && !rendered; attempt++) {
    await delay(250)
    if (!levels.size) continue
    rendered = await page.evaluate(async png => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + png
      await image.decode()
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.drawImage(image, 0, 0, 10, 10)
      const data = ctx.getImageData(0, 0, 10, 10).data
      let blue = 0
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] < 80 && data[i + 1] < 150 && data[i + 2] > 190) blue++
      }
      return blue > 50
    }, (await map.screenshot()).toString('base64'))
  }
  assert.ok(rendered, 'MapLibre did not paint the fixture tiles')
  const zoom = Math.max(...levels)
  await Promise.all([
    page.waitForRequest(request => {
      const path = new URL(request.url()).pathname
      return path.startsWith('/tiles/') && Number(path.split('/')[2]) > zoom
    }),
    page.locator('.maplibregl-ctrl-zoom-in').tap(),
  ])
  assert.equal(await page.locator('.gofa-map-pin').count(), 5)
  assert.equal(await page.locator('a[download],a[href*="/gpx"]').count(), 0)
  const connections = page.getByRole('checkbox', { name: labels.showTrails })
  assert.equal(await connections.isChecked(), false)
  await connections.tap()
  assert.equal(await connections.isChecked(), true)
  await connections.tap()
  const pins = page.locator('.gofa-business-pin')
  const toggle = page.getByRole('checkbox', { name: labels.showBusinesses })
  const count = await pins.count()
  assert.ok(count > 0)
  await toggle.tap()
  await pins.first().waitFor({ state: 'detached' })
  await toggle.tap()
  await pins.nth(count - 1).waitFor({ state: 'attached' })
  assert.equal(await pins.and(page.getByRole('link')).count(), count)
  const locale = url.pathname.split('/')[1]
  for (const link of await pins.all()) {
    assert.ok((await link.getAttribute('href')).startsWith('/' + locale + '/directory/'))
    const name = await link.getAttribute('aria-label')
    assert.ok(name.includes(labels.sampleServiceBadge) || name.includes(labels.verifiedServiceBadge))
  }

  // Recreating all markers on selection used to drop keyboard focus on the body.
  const picker = page.getByRole('group', { name: labels.flyTo })
  const choice = picker.getByRole('button', { name: /Maze|ማዜ/ })
  const title = await choice.innerText()
  const pin = page.locator('.gofa-map-pin').and(page.getByRole('button', { name: title, exact: true }))
  assert.equal(await pin.getAttribute('aria-pressed'), 'false')
  await pin.focus()
  await page.keyboard.press('Enter')
  await page.locator('aside h2').filter({ hasText: title }).waitFor()
  await page.locator('.gofa-map-pin[aria-pressed=true]').and(pin).waitFor({ state: 'attached' })
  assert.equal(await choice.getAttribute('aria-pressed'), 'true')
  assert.equal(await page.locator('.gofa-map-pin[aria-pressed=true]').count(), 1)
  assert.ok(await pin.evaluate(el => {
    const style = getComputedStyle(el)
    return el === document.activeElement && style.outlineStyle !== 'none' &&
      parseFloat(style.outlineWidth) >= 2 && el.offsetWidth === 22
  }), 'Selected map pin lost focus or its visible indicator')
  console.log(url.pathname, 'keyboard selection retained focus and service pins exposed localized links')
  if (failOneTile) await checkReducedMotion(page, picker, pin)
  assert.equal(failedTiles, failOneTile ? 1 : 0)
  assert.equal(await page.locator('main [role=status]').innerText(), '')
  assert.ok(await map.isVisible())
  console.log(url.pathname, 'fixture tiles rendered, zoom and service pin toggle passed, failed tiles:', failedTiles)
}

// Follow the exact Search targets on a map that has already failed. No
// renderer, style request or map interaction should be needed to read them.
async function checkTextLinks(page, url, labels, mode) {
  const locale = url.pathname.split('/')[1]
  const response = await fetch(url.origin + '/api/search?' + new URLSearchParams({ locale, type: 'trail' }))
  assert.equal(response.status, 200)
  const { results } = await response.json()
  assert.equal(results.length, 4)
  assert.equal(new Set(results.map(r => r.canonicalPath)).size, results.length)
  for (const hit of results) {
    assert.equal(hit.canonicalPath, url.pathname + '#' + hit.slug)
    assert.equal(hit.verificationStatus, 'illustrative_only')
    assert.match(hit.disclosure, locale === 'am' ? /አልተረጋገጠም.*GPX/ : /unverified.*GPX/i)
    await page.goto(url.origin + hit.canonicalPath)
    const card = page.locator('#' + hit.slug)
    assert.equal(await card.count(), 1)
    assert.equal(await card.locator('h3').innerText(), hit.title)
    assert.ok(await card.getByText(hit.summary, { exact: true }).isVisible())
    await page.waitForFunction(({ slug, disclosure }) => {
      const el = document.getElementById(slug)
      if (document.activeElement !== el) return false
      const notice = [...el.querySelectorAll('p')].find(p => p.innerText === disclosure)
      const header = document.querySelector('header').getBoundingClientRect()
      return notice && el.querySelector('h3').getBoundingClientRect().top >= header.bottom &&
        notice.getBoundingClientRect().bottom <= innerHeight
    }, hit)
    assert.equal(await page.locator('main [role=status]').innerText(), labels.unavailable)
  }
  console.log(url.pathname, mode, 'four text links and GPX cautions passed')
}

async function checkFallback(page, url, labels, mode) {
  const choices = page.getByRole('group', { name: labels.flyTo })
  const first = choices.getByRole('button').first()
  const viewport = page.getByTestId('map-viewport')
  if (mode === 'blocked-renderer') {
    // A short screen should get the picker without fetching the large renderer.
    await page.setViewportSize({ width: 320, height: 480 })
    await page.goto(url.href, { waitUntil: 'networkidle' })
    assert.ok(await viewport.evaluate(el => el.getBoundingClientRect().top >= innerHeight))
    assert.equal(await page.locator('.maplibregl-canvas').count(), 0)
    assert.equal(await choices.getByRole('button').count(), 5)
    let blocked = false
    await page.route('**/*.js', async route => {
      blocked = true
      await first.focus()
      await route.abort('blockedbyclient')
    })
    await viewport.scrollIntoViewIfNeeded()
    assert.equal(blocked, false, 'renderer requested before the full map was asked for')
    await openFullMap(page, labels)
    await page.getByRole('status').filter({ hasText: labels.unavailable }).waitFor()
    assert.ok(blocked, 'Expected a deferred renderer request')
    await page.unroute('**/*.js')
  } else if (mode === 'no-webgl') {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (/^(experimental-)?webgl2?$/.test(type)) {
          if (!window.deniedWebGL) document.querySelector('main [role=group] button')?.focus()
          window.deniedWebGL = true
          return null
        }
        return original.call(this, type, ...args)
      }
    })
    await page.goto(url.href)
    await openFullMap(page, labels)
  } else {
    // Hold the style until focus is inside the text picker, then fail it.
    await page.route(style, async route => {
      await first.focus()
      await route.abort('blockedbyclient')
    })
    await page.goto(url.href, { waitUntil: 'domcontentloaded' })
    await openFullMap(page, labels)
  }

  if (mode !== 'blocked-renderer') {
    await viewport.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  }
  const status = page.getByRole('status').filter({ hasText: labels.unavailable })
  await status.waitFor()
  if (mode === 'no-webgl') assert.ok(await page.evaluate(() => window.deniedWebGL))
  assert.equal(await status.innerText(), labels.unavailable)
  assert.ok(await first.evaluate(el => document.activeElement === el), 'Failure moved focus')
  assert.equal(await page.locator('.maplibregl-canvas:visible').count(), 0)
  assert.equal(await page.getByRole('checkbox').count(), 0)
  assert.equal(await choices.getByRole('button').count(), 5)
  if (mode !== 'blocked-renderer') await checkTextLinks(page, url, labels, mode)
  await page.setViewportSize({ width: 320, height: 700 })
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Fallback overflow')
  const maze = choices.getByRole('button', { name: /Maze|ማዜ/ })
  const title = await maze.innerText()
  await maze.tap()
  await page.locator('aside h2').filter({ hasText: title }).waitFor()
  assert.equal(await maze.getAttribute('aria-pressed'), 'true')
  const link = page.getByRole('link', { name: labels.openGuide })
  const guide = url.pathname.replace(/\/map$/, '/destinations/maze-valley-wildlife-corridor-zala')
  assert.equal(await link.getAttribute('href'), guide)
  await link.tap()
  await page.waitForURL(url.origin + guide)
  await page.locator('main h1').filter({ hasText: title }).waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'), guide.split('/')[1])
  console.log(url.pathname, mode, 'localized status, focus, text selection and guide navigation passed')
}

module.exports = async function checkMap(page, url, labels) {
  await checkRenderedMap(page, url, labels)
  for (const mode of ['blocked-style', 'no-webgl', 'one-tile', 'blocked-renderer']) {
    const probe = await page.context().newPage()
    const errors = []
    probe.on('pageerror', error => errors.push(error.message))
    try {
      if (mode === 'one-tile') await checkRenderedMap(probe, url, labels, true)
      else await checkFallback(probe, url, labels, mode)
      assert.deepEqual(errors, [], mode)
    } finally {
      await probe.close()
    }
  }
}
