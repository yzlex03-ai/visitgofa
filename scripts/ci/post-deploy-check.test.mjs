// Tests for scripts/release/post-deploy-check.mjs against small local servers
// that stand in for a deployment: one behind a login, one with it off, and
// broken copies. No network beyond 127.0.0.1, no secrets.
import assert from 'node:assert/strict'
import http from 'node:http'
import { run, KEY_PATHS } from '../release/post-deploy-check.mjs'

const BYPASS = 'fixture-bypass-not-a-real-secret'

function page(locale, { noindex = true } = {}) {
  return `<!DOCTYPE html><html lang="${locale}"><head>${noindex ? '<meta name="robots" content="noindex, nofollow"/>' : ''}</head><body><main><h1>Gofa</h1></main></body></html>`
}

function site({ login = true, noindex = true, robots = 'User-Agent: *\nDisallow: /\n', sitemap = '<urlset></urlset>', llms = false, redirect } = {}) {
  return http.createServer((req, res) => {
    const allowed = !login || req.headers['x-vercel-protection-bypass'] === BYPASS
    if (!allowed) {
      if (redirect) {
        res.writeHead(307, { location: redirect })
        return res.end()
      }
      res.writeHead(401, { 'content-type': 'text/html' })
      return res.end('Authentication Required')
    }
    const url = new URL(req.url, 'http://x')
    if (url.pathname === '/robots.txt') return res.end(robots)
    if (url.pathname === '/sitemap.xml') return res.end(sitemap)
    if (url.pathname === '/llms.txt' && llms) return res.end('# Visit Gofa\n')
    if (url.pathname === '/trip-sheet-sw.js') return res.end("const CACHE = 'visitgofa-trip-sheet-v1'")
    const locale = url.pathname.slice(1, 3)
    if (!['en', 'am'].includes(locale)) {
      res.writeHead(404)
      return res.end()
    }
    res.writeHead(200, { 'content-type': 'text/html' })
    res.end(page(locale, { noindex }))
  })
}

async function check(options, args = [], env = {}) {
  const server = site(options)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const origin = `http://127.0.0.1:${server.address().port}`
  const lines = []
  try {
    const ok = await run([origin, ...args], env, (line) => lines.push(line))
    return { ok, out: lines.join('\n') }
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
}

// Login on, no secret: passes, and says the page checks were skipped.
let r = await check({})
assert.equal(r.ok, true, r.out)
assert.match(r.out, /PASS Vercel login is on/)
assert.match(r.out, /Skipped the page checks/)

// A redirect to vercel.com counts as the login; one to anywhere else doesn't.
assert.equal((await check({ redirect: 'https://vercel.com/sso-api?url=x' })).ok, true)
r = await check({ redirect: 'https://example.test/' })
assert.equal(r.ok, false)
assert.match(r.out, /without signing in/)

// Login off: fails, naming the pages.
r = await check({ login: false })
assert.equal(r.ok, false)
assert.match(r.out, /FAIL \/en: answered 200 without signing in/)

// Login on, secret given: every page and file is checked, and the secret is
// never printed.
r = await check({}, [], { VERCEL_AUTOMATION_BYPASS_SECRET: BYPASS })
assert.equal(r.ok, true, r.out)
assert.match(r.out, new RegExp(`PASS ${KEY_PATHS.length * 2} key pages open`))
assert.doesNotMatch(r.out, new RegExp(BYPASS))

// A wrong secret fails instead of passing quietly, and still isn't printed.
r = await check({}, [], { VERCEL_AUTOMATION_BYPASS_SECRET: 'wrong-value' })
assert.equal(r.ok, false)
assert.match(r.out, /answered 401, expected 200/)
assert.doesNotMatch(r.out, /wrong-value/)

// Indexing slips: a page without noindex, a robots.txt that allows, a sitemap with pages.
r = await check({ noindex: false }, [], { VERCEL_AUTOMATION_BYPASS_SECRET: BYPASS })
assert.equal(r.ok, false)
assert.match(r.out, /no noindex/)
r = await check({ robots: 'User-Agent: *\nAllow: /\n' }, [], { VERCEL_AUTOMATION_BYPASS_SECRET: BYPASS })
assert.equal(r.ok, false)
assert.match(r.out, /robots\.txt/)
r = await check({ sitemap: '<urlset><url><loc>x</loc></url></urlset>' }, [], { VERCEL_AUTOMATION_BYPASS_SECRET: BYPASS })
assert.equal(r.ok, false)
assert.match(r.out, /sitemap/)
r = await check({ llms: true }, [], { VERCEL_AUTOMATION_BYPASS_SECRET: BYPASS })
assert.equal(r.ok, false)
assert.match(r.out, /llms\.txt/)

// --no-login: a local build with no login passes the page checks.
assert.equal((await check({ login: false }, ['--no-login'])).ok, true)

// Only a bare https origin, or http on this machine.
for (const bad of [['http://example.test'], ['https://example.test/en'], ['https://user:pw@example.test'], ['https://example.test?x=1'], []]) {
  await assert.rejects(run(bad, {}, () => {}), undefined, JSON.stringify(bad))
}
await assert.rejects(run(['https://example.test', '--allow'], {}, () => {}), /Unknown option/)

console.log('Post-deploy check passed its tests: login on and off, redirects, secret never printed, noindex, robots.txt, sitemap and llms.txt slips, and URL checks')
