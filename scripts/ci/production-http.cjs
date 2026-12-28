const assert = require('node:assert/strict')
const { execFileSync, spawn } = require('node:child_process')
const { setTimeout: delay } = require('node:timers/promises')
const { Client } = require('pg')
const { chromium } = require('playwright-core')
const checkAccessibility = require('./accessibility.cjs')
const checkMap = require('./map.cjs')
const checkNavigation = require('./navigation.cjs')
const checkSearch = require('./search.cjs')
const checkOfflineSheet = require('./offline-sheet.cjs')
const checkPerformance = require('./performance.cjs')
const { checkVisitorTools, checkPublicRoutes, checkVisitorSeed } = require('./visitor-tools.cjs')

const origin = 'http://127.0.0.1:3100'
const { DATABASE_URI, PGDATA } = process.env
assert.equal(process.env.NODE_ENV, 'production')
assert.equal(process.env.NEXT_PUBLIC_SERVER_URL, origin)
assert.equal(DATABASE_URI, 'postgresql://postgres:ci-only@127.0.0.1:55432/visitgofa_ci')
assert.match(PGDATA, /\/visitgofa-pg18\.[a-zA-Z0-9]+\/data$/)
assert.equal(process.env.CAL_DIY_BOOKING_WEBHOOK_URL, undefined)

const startDb = () => execFileSync('pg_ctl', ['-w', '-l', PGDATA + '/../postgres.log', 'start'], { stdio: 'inherit' })
const stopDb = () => execFileSync('pg_ctl', ['-w', '-m', 'fast', 'stop'], { stdio: 'inherit' })

async function query(sql, params) {
  const db = new Client({ connectionString: DATABASE_URI, connectionTimeoutMillis: 3000 })
  await db.connect()
  try {
    return (await db.query(sql, params)).rows
  } finally {
    await db.end()
  }
}

async function probes(up) {
  for (const [path, code, status] of [
    ['/api/health', 200, 'healthy'],
    ['/api/ready', up ? 200 : 503, up ? 'ready' : 'unavailable'],
  ]) {
    const response = await fetch(origin + path, { redirect: 'error', signal: AbortSignal.timeout(5000) })
    assert.equal(response.status, code, path)
    assert.deepEqual(await response.json(), { status })
    assert.match(response.headers.get('cache-control'), /no-store/)
    console.log('Database', up ? 'up' : 'stopped', path, code, status)
  }
}

async function visit(page, path, heading) {
  const response = await page.goto(origin + path)
  assert.equal(response.status(), 200, path)
  assert.equal(page.url(), origin + path)
  assert.equal(await page.locator('html').getAttribute('lang'), path.split('/')[1])
  await page.getByRole('heading', { name: heading, exact: true }).waitFor()
  await page.waitForLoadState('networkidle')
  console.log(path, '200, localized heading visible')
}

async function exercise(browser) {
  await probes(true)
  assert.deepEqual(await query('SHOW data_directory'), [{ data_directory: PGDATA }])
  await checkPublicRoutes(origin)
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/ci/search-metadata.cjs'], {
    stdio: 'inherit',
  })
  // The release checklist's post-deploy check, run here without the login
  // part, so the script and the build it checks can't drift apart.
  execFileSync(process.execPath, ['scripts/release/post-deploy-check.mjs', origin, '--no-login'], {
    stdio: 'inherit',
  })
  const unexpected = []
  for (const locale of ['en', 'am']) {
    const labels = require('../../messages/' + locale + '.json')
    const context = await browser.newContext({
      isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 },
      serviceWorkers: 'block',
    })
    context.setDefaultTimeout(15000)
    context.on('page', page => page.on('pageerror', error => unexpected.push(error.message)))
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin === origin) return route.continue()
      unexpected.push('Blocked external request: ' + url.origin)
      return route.abort()
    })
    const page = await context.newPage()
    await visit(page, '/' + locale, labels.Home.headline)
    await checkNavigation(page, labels.Nav)
    await checkMap(page, new URL('/' + locale + '/map', origin), labels.Map)
    await page.close()
    await checkVisitorTools(context, origin, locale, labels)
    await checkAccessibility(context, origin, locale, 'maze-valley-wildlife-corridor-zala')
    await checkSearch(context, origin, locale)
    await context.close()
    await checkPerformance(browser, origin, locale, 'maze-valley-wildlife-corridor-zala')
    await checkOfflineSheet(browser, origin, locale, labels)
    // The same audit at desktop width, where the menus and grids lay out differently.
    const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' })
    desktop.setDefaultTimeout(15000)
    await desktop.route('**/*', route =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
    await checkAccessibility(desktop, origin, locale, 'maze-valley-wildlife-corridor-zala')
    await desktop.close()
  }

  // Public pages never depend on the database: readiness reports the outage,
  // but the guides stay up.
  stopDb()
  await probes(false)
  for (const locale of ['en', 'am']) {
    const response = await fetch(origin + '/' + locale + '/search?q=Sawla', { signal: AbortSignal.timeout(5000) })
    assert.equal(response.status, 200, locale + ' search during database outage')
  }
  startDb()
  await probes(true)
  assert.deepEqual(unexpected, [])
  console.log('Recovery passed: readiness followed the database, public pages and search stayed up')
}

async function run() {
  startDb()
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', '3100'],
    { stdio: ['ignore', 'inherit', 'pipe'] })
  let errors = ''
  server.stderr.on('data', chunk => {
    errors += chunk
    process.stderr.write(chunk)
  })
  let browser
  try {
    for (let attempt = 0; attempt < 60; attempt++) {
      assert.equal(server.exitCode, null, 'Next.js exited during startup')
      if (await fetch(origin + '/api/health', { signal: AbortSignal.timeout(1000) }).catch(() => null)) break
      await delay(250)
    }
    browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
    console.log('Mobile Chromium', browser.version())
    await exercise(browser)
    assert.equal(server.exitCode, null)
    assert.doesNotMatch(errors, /uncaughtException|unhandledRejection/i)
  } finally {
    server.kill()
    await browser?.close()
  }
  await checkVisitorSeed(query)
}

run().catch(error => {
  console.error(error)
  process.exitCode = 1
})
