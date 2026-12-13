const assert = require('node:assert/strict')
const { setTimeout: delay } = require('node:timers/promises')
const style = 'https://tiles.openfreemap.org/styles/liberty'

// Exercise the real MapLibre renderer without depending on a public tile server.
// Only the style and tiles are fixtures. The page, WebGL, controls and pins are real.
async function checkRenderedMap(page, url, labels, failOneTile = false) {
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
  await page.route(style, route => route.fulfill({
    headers: { 'access-control-allow-origin': '*' },
    json: {
      version: 8,
      sources: { fixture: { type: 'raster', tileSize: 256, tiles: [url.origin + '/tiles/{z}/{x}/{y}.png'] } },
      layers: [{ id: 'base', type: 'raster', source: 'fixture' }],
    },
  }))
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
  assert.equal(failedTiles, failOneTile ? 1 : 0)
  assert.equal(await page.locator('main [role=status]').innerText(), '')
  assert.ok(await map.isVisible())
  console.log(url.pathname, 'fixture tiles rendered, zoom and service pin toggle passed, failed tiles:', failedTiles)
}

async function checkFallback(page, url, labels, mode) {
  const choices = page.getByRole('group', { name: labels.flyTo })
  const first = choices.getByRole('button').first()
  if (mode === 'no-webgl') {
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
  } else {
    // Hold the style until focus is inside the text picker, then fail it.
    await page.route(style, async route => {
      await first.focus()
      await route.abort('blockedbyclient')
    })
    await page.goto(url.href, { waitUntil: 'domcontentloaded' })
  }

  const status = page.getByRole('status').filter({ hasText: labels.unavailable })
  await status.waitFor()
  if (mode === 'no-webgl') assert.ok(await page.evaluate(() => window.deniedWebGL))
  assert.equal(await status.innerText(), labels.unavailable)
  assert.ok(await first.evaluate(el => document.activeElement === el), 'Failure moved focus')
  assert.equal(await page.locator('.maplibregl-canvas:visible').count(), 0)
  assert.equal(await page.getByRole('checkbox').count(), 0)
  assert.equal(await choices.getByRole('button').count(), 5)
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
  for (const mode of ['blocked-style', 'no-webgl', 'one-tile']) {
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
