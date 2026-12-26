const assert = require('node:assert/strict')
const http = require('node:http')

// My trip sheet opens without a signal once it has been opened online, and the
// offline worker covers that page only. Other checks block service workers,
// so this one has a context of its own. Playwright's offline switch doesn't
// reach a service worker's own requests, so the site is reached through a
// small local relay that this check then shuts, which cuts the network for
// real.
function relay(origin) {
  const target = new URL(origin)
  const sockets = new Set()
  const server = http.createServer((req, res) => {
    const upstream = http.request(
      { host: target.hostname, port: target.port, path: req.url, method: req.method, headers: { ...req.headers, host: target.host } },
      (response) => {
        res.writeHead(response.statusCode, response.headers)
        response.pipe(res)
      },
    )
    upstream.on('error', () => res.destroy())
    req.pipe(upstream)
  })
  server.on('connection', (socket) => {
    sockets.add(socket)
    socket.on('close', () => sockets.delete(socket))
  })
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({
    origin: 'http://127.0.0.1:' + server.address().port,
    close: () => new Promise((done) => {
      for (const socket of sockets) socket.destroy()
      server.close(() => done())
    }),
  })))
}

module.exports = async function checkOfflineSheet(browser, origin, locale, labels) {
  const site = await relay(origin)
  const context = await browser.newContext({
    isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 },
    serviceWorkers: 'allow',
  })
  context.setDefaultTimeout(15000)
  await context.route('**/*', route =>
    new URL(route.request().url()).origin === site.origin ? route.continue() : route.abort())
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const root = site.origin + '/' + locale
  const sheet = root + '/plan/saved'
  const slug = 'maze-valley-wildlife-corridor-zala'

  try {
    await page.goto(root + '/destinations/' + slug, { waitUntil: 'networkidle' })
    const save = page.locator(`button[data-save-place="${slug}"]`)
    await page.waitForFunction(s => !document.querySelector(`button[data-save-place="${s}"]`).disabled, slug)
    await save.click()
    assert.equal(await save.getAttribute('aria-pressed'), 'true')

    await page.goto(sheet, { waitUntil: 'networkidle' })
    const note = page.locator('[data-trip-sheet-offline]')
    await note.waitFor()
    assert.equal(await note.innerText(), labels.Saved.offline)
    const scopes = await page.evaluate(async () =>
      (await navigator.serviceWorker.getRegistrations()).map(r => new URL(r.scope).pathname))
    assert.deepEqual(scopes, ['/' + locale + '/plan/saved'], 'the worker covers the trip sheet only')
    // Wait until the sheet and every script it ran are kept.
    await page.waitForFunction(async () => {
      const cache = await caches.open('visitgofa-trip-sheet-v1')
      const kept = new Set((await cache.keys()).map(r => r.url))
      const scripts = performance.getEntriesByType('resource').map(e => e.name)
        .filter(n => n.startsWith(location.origin + '/_next/static/') && n.endsWith('.js'))
      return kept.has(location.origin + location.pathname) && scripts.length > 0 && scripts.every(s => kept.has(s))
    }, null, { polling: 250 })

    // Cut the network, then open the sheet again.
    await site.close()
    await context.setOffline(true)
    const offline = await page.reload({ waitUntil: 'load' })
    assert.ok(offline.fromServiceWorker(), 'the offline sheet did not come from the kept copy')
    await page.locator(`li[data-saved-place="${slug}"]`).waitFor()
    assert.equal(await page.locator('main h1').innerText(), labels.Saved.heading)
    // Pages the worker doesn't cover still need the network.
    const other = await context.newPage()
    await assert.rejects(other.goto(root + '/plan'), 'a page outside the trip sheet opened offline')
    await other.close()
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
    await site.close()
  }
  console.log(locale, 'My trip sheet opens offline after one visit, and the worker covers that page only')
}
