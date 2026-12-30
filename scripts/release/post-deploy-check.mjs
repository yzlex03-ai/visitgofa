#!/usr/bin/env node
// Post-deploy check for VisitGofa. Read-only: it sends GET requests and
// changes nothing on the deployment.
//
//   node scripts/release/post-deploy-check.mjs https://visitgofa-tau.vercel.app
//   node scripts/release/post-deploy-check.mjs http://127.0.0.1:3100 --no-login
//
// While the site is private, the Vercel login must stay on and search engines
// must stay out. By default this checks both:
//   1. Every key page, in English and Amharic, is behind the Vercel login when
//      asked for without credentials (401, or a redirect to vercel.com).
//   2. Only if the person running it has set VERCEL_AUTOMATION_BYPASS_SECRET in
//      their own shell, the same pages open (200, right language) and still say
//      noindex, robots.txt still disallows everything, the sitemap lists no
//      pages and llms.txt answers 404. The value is read from the environment,
//      sent only to the URL given, and never printed or stored.
// --no-login skips step 1 and runs step 2 without credentials, for a local
// production build (CI uses this).
//
// Exit code 0 means every check that ran passed; 1 means one failed.

const LOCALES = ['en', 'am']
export const KEY_PATHS = [
  '',
  '/destinations/maze-valley-wildlife-corridor-zala',
  '/things-to-do',
  '/areas',
  '/plan',
  '/plan/when-to-go',
  '/plan/travel-with-care',
  '/plan/saved',
  '/gallery',
  '/culture',
  '/news',
  '/about',
  '/contact',
  '/search?q=Sawla',
]
const SITE_FILES = ['/robots.txt', '/sitemap.xml', '/llms.txt', '/trip-sheet-sw.js']

function parseArgs(argv) {
  const args = argv.filter((a) => !a.startsWith('--'))
  const flags = new Set(argv.filter((a) => a.startsWith('--')))
  for (const flag of flags) {
    if (flag !== '--no-login') throw new Error(`Unknown option ${flag}`)
  }
  if (args.length !== 1) throw new Error('Give one deployment URL, for example https://visitgofa-tau.vercel.app')
  const url = new URL(args[0])
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) {
    throw new Error('Use an https URL (http only for a local build on 127.0.0.1)')
  }
  if (url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) {
    throw new Error('Give the bare origin, with no path, query, sign-in details or #')
  }
  return { origin: url.origin, expectLogin: !flags.has('--no-login') }
}

async function get(origin, path, headers = {}) {
  const response = await fetch(origin + path, {
    method: 'GET',
    redirect: 'manual',
    headers: { 'user-agent': 'visitgofa-post-deploy-check', ...headers },
    signal: AbortSignal.timeout(20_000),
  })
  const body = response.status === 200 ? await response.text() : (await response.body?.cancel(), '')
  return { status: response.status, location: response.headers.get('location') ?? '', robots: response.headers.get('x-robots-tag') ?? '', body }
}

function isLoginWall({ status, location }) {
  if (status === 401) return true
  if (status >= 300 && status < 400 && location) {
    try {
      const host = new URL(location, 'https://placeholder.invalid').hostname
      return host === 'vercel.com' || host.endsWith('.vercel.com')
    } catch {
      return false
    }
  }
  return false
}

export async function run(argv, env = process.env, log = console.log) {
  const { origin, expectLogin } = parseArgs(argv)
  const failures = []
  const passed = []
  const pagePaths = LOCALES.flatMap((locale) => KEY_PATHS.map((path) => `/${locale}${path}`))

  if (expectLogin) {
    for (const path of [...pagePaths, ...SITE_FILES]) {
      const result = await get(origin, path)
      if (!isLoginWall(result)) failures.push(`${path}: answered ${result.status} without signing in; the Vercel login should block it`)
    }
    if (!failures.length) passed.push(`Vercel login is on: all ${pagePaths.length + SITE_FILES.length} addresses refuse a visitor who isn't signed in`)
  }

  const secret = expectLogin ? env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim() : undefined
  if (expectLogin && !secret) {
    log('Skipped the page checks: VERCEL_AUTOMATION_BYPASS_SECRET is not set in this shell.')
    log('Open the pages listed in RELEASE_CHECKLIST.md in a browser signed in to Vercel instead.')
  } else {
    const headers = secret ? { 'x-vercel-protection-bypass': secret } : {}
    const before = failures.length
    for (const path of pagePaths) {
      const locale = path.slice(1, 3)
      const result = await get(origin, path, headers)
      if (result.status !== 200) {
        failures.push(`${path}: answered ${result.status}, expected 200`)
        continue
      }
      if (!new RegExp(`<html[^>]* lang="${locale}"`).test(result.body)) failures.push(`${path}: page language is not ${locale}`)
      if (!/<meta name="robots" content="[^"]*noindex/.test(result.body) && !/noindex/.test(result.robots)) {
        failures.push(`${path}: no noindex; search engines could list it`)
      }
      if (!/<h1[\s>]/.test(result.body)) failures.push(`${path}: no main heading`)
    }
    const robots = await get(origin, '/robots.txt', headers)
    if (robots.status !== 200 || !/^Disallow:\s*\/\s*$/m.test(robots.body) || /^Allow:/m.test(robots.body)) {
      failures.push('/robots.txt: should answer 200 with "Disallow: /" and no Allow line')
    }
    const sitemap = await get(origin, '/sitemap.xml', headers)
    if (sitemap.status !== 200 || /<url>/.test(sitemap.body)) failures.push('/sitemap.xml: should list no pages while the site is private')
    const llms = await get(origin, '/llms.txt', headers)
    if (llms.status !== 404) failures.push('/llms.txt: should answer 404 while the site is private')
    const worker = await get(origin, '/trip-sheet-sw.js', headers)
    if (worker.status !== 200 || !worker.body.includes('visitgofa-trip-sheet-')) failures.push('/trip-sheet-sw.js: the offline trip sheet worker is missing')
    if (failures.length === before) {
      passed.push(`${pagePaths.length} key pages open in English and Amharic, each says noindex; robots.txt blocks everything; the sitemap is empty and llms.txt is not served`)
    }
  }

  for (const line of passed) log('PASS ' + line)
  for (const line of failures) log('FAIL ' + line)
  return failures.length === 0
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run(process.argv.slice(2))
    .then((ok) => process.exit(ok ? 0 : 1))
    .catch((error) => {
      console.error('ERROR ' + error.message)
      process.exit(1)
    })
}
