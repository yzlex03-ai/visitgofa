const assert = require('node:assert/strict')
const checkReflow = require('./reflow.cjs')
const checkFormFocus = require('./form-focus.cjs')
const { checkValidationFocus } = checkFormFocus
const { execFileSync, spawn } = require('node:child_process')
const { setTimeout: delay } = require('node:timers/promises')
const { Client } = require('pg')
const { chromium } = require('playwright-core')
const checkMap = require('./map.cjs')
const checkNavigation = require('./navigation.cjs')
const checkAssistant = require('./assistant.cjs')
const { checkVisitorTools, checkPublicRoutes, checkVisitorSeed } = require('./visitor-tools.cjs')

const origin = 'http://127.0.0.1:3100'
const slug = 'sample-sawla-gateway-hotel'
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

async function snapshot() {
  // Include child rows too, so rolled-back audit writes cannot leak languages.
  return Promise.all(['business_inquiries', 'guide_booking_requests', 'audit_logs',
    'guide_booking_requests_requested_languages'].map(table => query(`SELECT * FROM ${table} ORDER BY id`)))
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

async function matchReceipt(guide, receipt, submitted) {
  const ref = receipt.referenceCode
  const { visitorName, visitorEmail, preferredLocale } = submitted
  assert.equal(receipt.ok, true)
  assert.equal(receipt.storedInCms, true)
  assert.match(ref, guide ? /^VG-GBR-\d{8}-[A-F0-9]{8}$/ : /^VG-INQ-\d{8}-[A-F0-9]{8}$/)
  if (!guide) {
    assert.equal(receipt.business.isVerifiedBusiness, false)
    assert.deepEqual(receipt.handoff.availableChannels, ['structured_form'])
    for (const link of ['whatsappUrl', 'telegramUrl', 'mailtoUrl', 'websiteUrl']) {
      assert.equal(receipt.handoff[link], null)
    }
    assert.deepEqual(await query(`
      SELECT visitor_name, visitor_email, preferred_locale, message, business_slug, status, preferred_channel
      FROM business_inquiries WHERE reference_code = $1`, [ref]), [{
      visitor_name: visitorName, visitor_email: visitorEmail, preferred_locale: preferredLocale,
      message: submitted.message, business_slug: slug, status: 'received', preferred_channel: 'structured_form',
    }])
  } else {
    assert.equal(receipt.isConfirmedBooking, false)
    assert.equal(receipt.bookingStatus, 'unconfirmed_request')
    assert.equal('handoff' in receipt, false)
    assert.match(receipt.disclaimer.en, /Nothing is sent/)
    assert.match(receipt.disclaimer.am, /አይላክም/)
    assert.deepEqual(await query(`
      SELECT visitor_name, visitor_email, preferred_locale, special_requirements, booking_status,
             target_route_or_destination_slug, integration_decision_note
      FROM guide_booking_requests WHERE reference_code = $1`, [ref]), [{
      visitor_name: visitorName, visitor_email: visitorEmail, preferred_locale: preferredLocale,
      special_requirements: submitted.specialRequirements, booking_status: 'unconfirmed_request',
      target_route_or_destination_slug: 'custom-gofa-circuit',
      integration_decision_note: 'local_demo_only_no_external_handoff',
    }])
    assert.deepEqual(await query(`
      SELECT action_type, target_collection, new_status, metadata FROM audit_logs
      WHERE target_document_slug = $1`, [ref]), [{
      action_type: 'create', target_collection: 'guide-booking-requests', new_status: 'unconfirmed_request',
      metadata: { serviceType: submitted.serviceType, partySize: submitted.partySize, durationDays: submitted.durationDays },
    }])
  }
  console.log(preferredLocale, ref, guide ? 'matched one guide row and one audit' : 'matched one inquiry')
}

async function openForm(context, locale, labels, guide) {
  const page = await context.newPage()
  const prefix = guide ? 'guide' : 'inquiry'
  const endpoint = origin + (guide ? '/api/guides/book' : '/api/businesses/inquire')
  await visit(page, '/' + locale + (guide ? '/practical' : '/directory/' + slug),
    guide ? labels.Practical.guideFormHeading : labels.Directory.formHeading)
  await checkReflow(page, page.locator('main form'))
  await checkFormFocus(page)
  await checkValidationFocus(
    page,
    endpoint,
    locale,
    guide ? labels.Practical : labels.Directory,
    guide,
  )
  const field = name => page.locator('#' + prefix + '-' + name)
  const name = locale === 'am' ? 'የሙከራ ስም' : 'Synthetic CI visitor'
  const note = locale === 'am' ? 'ይህ የሙከራ ጥያቄ ብቻ ነው።' : 'Synthetic request for CI only.'
  if (guide) await field('target-route').selectOption('custom-gofa-circuit')
  await field('visitor-name').fill(name)
  await field(guide ? 'start-date' : 'travel-date').fill('CI fixture only')
  await field(guide ? 'special-requirements' : 'message').fill(note)

  return async mode => {
    const email = `${mode}-${prefix}-${locale}@example.invalid`
    await field('visitor-email').fill(email)
    await field('party-size').fill(mode === 'audit' ? '29' : '2')
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url() === endpoint && r.request().method() === 'POST'),
      page.locator('form button[type=submit]').tap(),
    ])
    const input = response.request().postDataJSON()
    assert.equal(input.preferredLocale, locale)
    assert.equal(input.visitorName, name)
    assert.equal(input.visitorEmail, email)
    assert.equal(input.partySize, mode === 'audit' ? 29 : 2)
    assert.equal(guide ? input.specialRequirements : input.message, note)
    const body = await response.json()
    assert.ok(!JSON.stringify(body).includes(email))
    const status = page.locator('main [role=status]')
    if (mode === 'save') {
      assert.equal(response.status(), 201, JSON.stringify(body))
      await matchReceipt(guide, body, input)
      await status.getByText(body.referenceCode, { exact: false }).waitFor()
      assert.equal(await status.locator('a').count(), 0)
      await checkReflow(page, status)
      assert.ok((await status.textContent()).includes(guide ? labels.Practical.guideSuccessTitle : labels.Directory.successTitle))
    } else {
      assert.equal(response.status(), 503, mode + ': ' + JSON.stringify(body))
      assert.deepEqual(Object.keys(body).sort(), ['code', 'error', 'ok'])
      assert.equal(body.ok, false)
      assert.equal(body.code, 'STORAGE_UNAVAILABLE')
      assert.match(body.error.en, /save your/)
      assert.match(body.error.am, /ጥያቄዎን/)
      await page.locator('main [role=alert]').filter({ hasText: body.error[locale] }).waitFor()
      assert.equal(await status.count(), 0, 'Previous receipt remained visible on a failed retry')
      await checkReflow(page, page.locator('main [role=alert]'))
      console.log(locale, prefix, mode, '503, localized error, no receipt or handoff')
    }
  }
}

async function exercise(browser) {
  await probes(true)
  assert.deepEqual(await query('SHOW data_directory'), [{ data_directory: PGDATA }])
  assert.deepEqual(await snapshot(), [[], [], [], []])
  await query(`
    ALTER TABLE business_inquiries ADD CONSTRAINT ci_inquiry CHECK (visitor_email NOT LIKE 'reject-%');
    ALTER TABLE guide_booking_requests ADD CONSTRAINT ci_guide CHECK (visitor_email NOT LIKE 'reject-%');
    ALTER TABLE audit_logs ADD CONSTRAINT ci_audit CHECK (metadata->>'partySize' IS DISTINCT FROM '29');
  `)
  await checkPublicRoutes(origin)
  execFileSync(process.execPath, ['--import', 'tsx', 'scripts/ci/search-metadata.cjs'], {
    stdio: 'inherit',
  })
  const forms = []
  const unexpected = []
  for (const locale of ['en', 'am']) {
    const labels = require('../../messages/' + locale + '.json')
    const context = await browser.newContext({
      isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 },
      serviceWorkers: 'block',
      // Two synthetic visitors keep each flow within the normal five-request limit.
      extraHTTPHeaders: { 'x-forwarded-for': locale === 'en' ? '192.0.2.1' : '192.0.2.2' },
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
    await checkAssistant(context, origin, locale)
    for (const guide of [false, true]) {
      const submit = await openForm(context, locale, labels, guide)
      forms.push(submit)
      await submit('save')
      const saved = await snapshot()
      await submit('reject')
      assert.deepEqual(await snapshot(), saved)
      if (guide) {
        await submit('audit')
        assert.deepEqual(await snapshot(), saved, 'Failed audit must roll back the request and its languages')
      }
    }
  }

  const beforeStop = await snapshot()
  assert.deepEqual(beforeStop.map(rows => rows.length), [2, 2, 2, 6])
  stopDb()
  await probes(false)
  for (const submit of forms) await submit('outage')
  await probes(false)
  startDb()
  await probes(true)
  assert.deepEqual(await snapshot(), beforeStop, 'Stored rows changed across the outage')
  assert.deepEqual(unexpected, [])
  console.log('Recovery passed: 2 inquiries, 2 unconfirmed requests, 2 audits, no orphan rows or outside handoffs')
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
