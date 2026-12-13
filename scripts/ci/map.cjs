const assert = require('node:assert/strict')
const { setTimeout: delay } = require('node:timers/promises')

// Exercise the real MapLibre renderer without depending on a public tile server.
// Only the style and tiles are fixtures. The page, WebGL, controls and pins are real.
module.exports = async function checkMap(page, url, labels) {
  const tile = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#2563eb'
    ctx.fillRect(0, 0, 256, 256)
    return canvas.toDataURL().split(',')[1]
  })
  const levels = new Set()
  const style = 'https://tiles.openfreemap.org/styles/liberty'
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
  console.log(url.pathname, 'fixture tiles rendered, zoom and service pin toggle passed')
}
