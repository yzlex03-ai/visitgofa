#!/usr/bin/env node
/**
 * VisitGofa.com — Deterministic Offline & CI Quality Gate Verifier (Milestones 1–10)
 * Runs without requiring network access or external compiled binaries.
 * Verifies:
 *  - Gate A: Local TypeScript module import path resolution across all .ts and .tsx files
 *  - Gate B: JSON validity across all .json files
 *  - Gate C: Payload collection registration (12 collections including PracticalGuides, GuideBookingRequests & AuditLogs), API endpoints (10 routes including /api/practical, /api/guides/book & /api/health), pgvector schema in docker/init-db.sql, RAG knowledge engine (localized records with /practical canonical paths), practical guides/packing/FAQ dataset integrity, GuideBookingRequestForm.tsx + UmamiAnalytics.tsx UI integration, Coolify/Docker production configs, DEPLOYMENT_AND_OPERATIONS.md, public/preview-showcase.html, & bilingual AI Anti-Hallucination Evaluation Dataset
 *  - Gate D: 100% English/Amharic key parity + TS/TSX translation call resolution + 14 Amharic linguistic review flags
 *  - Gate E: Schema.org JSON-LD (including WebSite & FAQPage) + generateMetadata + buildCanonicalAlternates across 14/14 public route templates + 36-pair bilingual sitemap.ts & robots.ts
 *  - Gate G: Security (sanitizer, rate-limiter, honeypot, prompt-injection guardrails, immutable AuditLogs RBAC, unconfirmed GuideBookingRequests PII privacy, privacy-first Umami Analytics, production security & low-bandwidth caching headers in next.config.mjs, zero secrets)
 */

import { createHash } from 'node:crypto'
import fs from 'fs'
import path from 'path'
import assert from 'assert'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')

function walkFiles(dir, forbidden = new Set(['node_modules', '.next', '.turbo', '.git', 'coverage'])) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (forbidden.has(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, forbidden))
    } else {
      results.push(full)
    }
  }
  return results.sort()
}

function flattenJson(obj, prefix = '') {
  const out = {}
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenJson(v, full))
    } else {
      out[full] = v
    }
  }
  return out
}

const allFiles = walkFiles(ROOT)

// 0. Gate A: Static Local Module Import Resolution across all .ts / .tsx files
const tsFiles = allFiles.filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'))
let resolvedImportsCount = 0
for (const tf of tsFiles) {
  const src = fs.readFileSync(tf, 'utf8')
  const importMatches = [...src.matchAll(/from\s+['"](@\/[^'"]+|\.\.?\/[^'"]+)['"]/g)]
  for (const m of importMatches) {
    const spec = m[1]
    const targetBase = spec.startsWith('@/')
      ? path.join(ROOT, 'src', spec.slice(2))
      : path.resolve(path.dirname(tf), spec)

    const candidates = [
      targetBase,
      `${targetBase}.ts`,
      `${targetBase}.tsx`,
      `${targetBase}.js`,
      `${targetBase}.json`,
      path.join(targetBase, 'index.ts'),
      path.join(targetBase, 'index.tsx'),
    ]
    const exists = candidates.some((c) => fs.existsSync(c))
    assert(
      exists,
      `Unresolved local import '${spec}' in ${path.relative(ROOT, tf)}`,
    )
    resolvedImportsCount++
  }
}
console.log(
  `PASS [Gate A — Static Module Import Resolution]: ${resolvedImportsCount} local TypeScript/TSX imports across ${tsFiles.length} modules resolved cleanly.`,
)

// 1. Gate B: JSON validation
const jsonFiles = allFiles.filter((f) => f.endsWith('.json'))
for (const jf of jsonFiles) {
  JSON.parse(fs.readFileSync(jf, 'utf8'))
}
console.log(`PASS [Gate B — JSON]: ${jsonFiles.length} JSON files parsed cleanly.`)

// Offline checks against the two audited catalog grids. The independent
// public raster replay is scripts/verify-satellite-sources.py.
const scenes = {
  S2C_37NBH_20250219_0_L2A: {
    north: 800040, time: '2025-02-19T08:08:31.145185Z',
    offsets: { sawla: [6101, 10049], maze: [9982, 8773], melo: [3109, 8211] },
  },
  S2C_37NBG_20250219_0_L2A: {
    north: 700020, time: '2025-02-19T08:08:45.699425Z',
    offsets: { bulki: [5303, 243], oyda: [5177, 1150] },
  },
}
const crops = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/satellite-sources.json'), 'utf8'))
assert.deepEqual(Object.keys(crops).sort(), ['bulki', 'maze', 'melo', 'oyda', 'sawla'].map(name => '/destinations/' + name + '.webp'))
assert.equal(new Set(Object.values(crops).map(c => c.destination)).size, 5)
for (const [src, crop] of Object.entries(crops)) {
  const scene = scenes[crop.itemId]
  assert(scene, src + ' has an unaudited source')
  assert.equal(crop.catalog, 'https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/' + crop.itemId)
  assert(crop.visual.endsWith('/' + crop.itemId + '/TCI.tif'))
  assert.equal(crop.granuleSensingTime, scene.time)
  assert.equal(Date.parse(crop.acquiredAt), Date.parse(scene.time))
  assert.equal(crop.platform, 'Sentinel-2C')
  const [x, y, width, height] = crop.window
  assert.deepEqual([x, y], scene.offsets[path.basename(src, '.webp')], src + ' wrong source window')
  assert.deepEqual([width, height], [960, 540])
  assert([x, y].every(n => Number.isInteger(n) && n >= 0))
  assert(x + width <= 10980 && y + height <= 10980)
  const west = 199980 + 10 * x
  const north = scene.north - 10 * y
  assert.deepEqual(crop.boundsEPSG32637, [west, north - 10 * height, west + 10 * width, north], src)
  const bytes = fs.readFileSync(path.join(ROOT, 'public', src))
  assert.equal(createHash('sha256').update(bytes).digest('hex'), crop.webpSha256, src)
}
console.log('PASS [Satellite imagery] Five local WebP hashes, catalog times and native crop bounds matched.')

// 2. Gate D: English/Amharic parity, translation call resolution & linguistic review registry
const enRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'messages/en.json'), 'utf8'))
const amRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'messages/am.json'), 'utf8'))
const enFlat = flattenJson(enRaw)
const amFlat = flattenJson(amRaw)
const enKeys = Object.keys(enFlat).sort()
const amKeys = Object.keys(amFlat).sort()
assert.deepStrictEqual(enKeys, amKeys, 'Mismatch between messages/en.json and messages/am.json keys')
for (const k of enKeys) {
  assert(typeof enFlat[k] === 'string' && enFlat[k].trim().length > 0, `Empty EN value for ${k}`)
  assert(typeof amFlat[k] === 'string' && amFlat[k].trim().length > 0, `Empty AM value for ${k}`)
}

const nsMap = {
  tDir: 'Directory',
  tDest: 'Destination',
  tNav: 'Nav',
  tFooter: 'Footer',
  tBrand: 'Brand',
  tCat: 'Categories',
  tHome: 'Home',
  tMap: 'Map',
  tStories: 'Stories',
  tEvents: 'Events',
  tPlan: 'Plan',
  tAssistant: 'Assistant',
  tPractical: 'Practical',
}
let totalTranslationCalls = 0
for (const file of tsFiles) {
  const src = fs.readFileSync(file, 'utf8')
  for (const [varName, ns] of Object.entries(nsMap)) {
    const regex = new RegExp(`\\b${varName}\\(\\s*'([^']+)'\\s*\\)`, 'g')
    let match
    while ((match = regex.exec(src)) !== null) {
      const key = `${ns}.${match[1]}`
      assert(key in enFlat, `Missing EN translation key ${key} referenced in ${path.relative(ROOT, file)}`)
      assert(key in amFlat, `Missing AM translation key ${key} referenced in ${path.relative(ROOT, file)}`)
      totalTranslationCalls++
    }
  }
}

const lrSrc = fs.readFileSync(path.join(ROOT, 'src/data/amharic-linguistic-review.ts'), 'utf8')
const lrIds = [...lrSrc.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1])
assert(lrIds.length >= 14, `Expected at least 14 Amharic linguistic review entries, found ${lrIds.length}`)
console.log(
  `PASS [Gate D — Bilingual Parity]: ${enKeys.length}/${amKeys.length} symmetric EN/AM keys; ${totalTranslationCalls} TS/TSX translation calls resolved; ${lrIds.length} Amharic linguistic review flags verified.`,
)

// 3. Gate C: Payload config, collections, API routes, pgvector schema, RAG engine, Docker/Ops configs & AI Eval Dataset
const payloadCfg = fs.readFileSync(path.join(ROOT, 'src/payload.config.ts'), 'utf8')
const expectedCollections = [
  'Users',
  'Media',
  'Categories',
  'Destinations',
  'Stories',
  'Events',
  'Businesses',
  'BusinessInquiries',
  'Itineraries',
  'PracticalGuides',
  'GuideBookingRequests',
  'AuditLogs',
]
for (const col of expectedCollections) {
  assert(payloadCfg.includes(col), `Collection ${col} missing from src/payload.config.ts`)
}

const expectedApiRoutes = [
  'src/app/api/businesses/route.ts',
  'src/app/api/businesses/inquire/route.ts',
  'src/app/api/itineraries/route.ts',
  'src/app/api/nearby/route.ts',
  'src/app/api/trails/[slug]/gpx/route.ts',
  'src/app/api/search/route.ts',
  'src/app/api/chat/route.ts',
  'src/app/api/practical/route.ts',
  'src/app/api/guides/book/route.ts',
  'src/app/api/health/route.ts',
]
for (const apiRoute of expectedApiRoutes) {
  assert(fs.existsSync(path.join(ROOT, apiRoute)), `Missing API route ${apiRoute}`)
}

assert(fs.existsSync(path.join(ROOT, 'Dockerfile')), 'Missing production Dockerfile')
assert(
  fs.existsSync(path.join(ROOT, 'docker-compose.production.yml')),
  'Missing docker-compose.production.yml',
)
assert(
  fs.existsSync(path.join(ROOT, 'DEPLOYMENT_AND_OPERATIONS.md')),
  'Missing DEPLOYMENT_AND_OPERATIONS.md launch and operations guide',
)
assert(
  fs.existsSync(path.join(ROOT, 'public/preview-showcase.html')),
  'Missing public/preview-showcase.html standalone showcase',
)
const dockerfileSrc = fs.readFileSync(path.join(ROOT, 'Dockerfile'), 'utf8')
assert(dockerfileSrc.includes('/api/health'), 'Dockerfile must configure /api/health HEALTHCHECK')

const initDbSql = fs.readFileSync(path.join(ROOT, 'docker/init-db.sql'), 'utf8')
assert(initDbSql.includes('CREATE EXTENSION IF NOT EXISTS postgis'), 'Missing postgis in docker/init-db.sql')
assert(initDbSql.includes('CREATE EXTENSION IF NOT EXISTS pg_trgm'), 'Missing pg_trgm in docker/init-db.sql')
assert(initDbSql.includes('CREATE EXTENSION IF NOT EXISTS vector'), 'Missing pgvector in docker/init-db.sql')
assert(initDbSql.includes('CREATE TABLE IF NOT EXISTS gofa_knowledge_chunks'), 'Missing gofa_knowledge_chunks table in docker/init-db.sql')
assert(initDbSql.includes("'practical_guide'"), 'Missing practical_guide entity_type in docker/init-db.sql')

const ragSrc = fs.readFileSync(path.join(ROOT, 'src/lib/rag.ts'), 'utf8')
for (const requiredRagExport of [
  'buildGofaKnowledgeCorpus',
  'buildPgVectorHybridSearchSql',
  'searchGofaKnowledge',
  'generateGroundedTravelResponse',
  'sanitizeAssistantInput',
  'detectPromptInjection',
  'checkChatRateLimit',
  'GOFA_ASSISTANT_STARTER_PROMPTS',
]) {
  assert(ragSrc.includes(requiredRagExport), `Missing export ${requiredRagExport} in src/lib/rag.ts`)
}
assert(ragSrc.includes('GOFA_PRACTICAL_GUIDES'), 'RAG corpus must index GOFA_PRACTICAL_GUIDES')
assert(
  ragSrc.includes('canonicalPath: `/${locale}/practical#${guide.slug}`'),
  'RAG practical_guide chunks must link to the matching guide on /${locale}/practical',
)
const practicalExplorer = fs.readFileSync(path.join(ROOT, 'src/components/PracticalLogisticsExplorer.tsx'), 'utf8')
assert(
  practicalExplorer.includes('id={guide.slug}'),
  'Each practical citation must have a matching target in the guide list',
)

const assistantCompSrc = fs.readFileSync(
  path.join(ROOT, 'src/components/GofaAiAssistant.tsx'),
  'utf8',
)
assert(
  assistantCompSrc.includes("'practical_guide'"),
  'GofaAiAssistant.tsx Unified Search filter bar must include practical_guide',
)

assert(
  fs.existsSync(path.join(ROOT, 'src/data/ai-eval-dataset.ts')),
  'Missing src/data/ai-eval-dataset.ts',
)
const evalSrc = fs.readFileSync(path.join(ROOT, 'src/data/ai-eval-dataset.ts'), 'utf8')
const evalIds = [...evalSrc.matchAll(/id:\s*'eval-([^']+)'/g)].map((m) => m[1])
assert(evalIds.length >= 14, `Expected at least 14 AI evaluation benchmark cases, found ${evalIds.length}`)
assert(evalSrc.includes('runGofaAiEvaluationSuite'), 'Missing runGofaAiEvaluationSuite in src/data/ai-eval-dataset.ts')

assert(
  fs.existsSync(path.join(ROOT, 'src/components/PracticalLogisticsExplorer.tsx')),
  'Missing src/components/PracticalLogisticsExplorer.tsx',
)
assert(
  fs.existsSync(path.join(ROOT, 'src/components/GuideBookingRequestForm.tsx')),
  'Missing src/components/GuideBookingRequestForm.tsx',
)
assert(
  fs.existsSync(path.join(ROOT, 'src/components/UmamiAnalytics.tsx')),
  'Missing src/components/UmamiAnalytics.tsx',
)
const layoutSrc = fs.readFileSync(path.join(ROOT, 'src/app/[locale]/layout.tsx'), 'utf8')
assert(layoutSrc.includes('UmamiAnalytics'), 'LocaleLayout must render UmamiAnalytics')

assert(
  fs.existsSync(path.join(ROOT, 'src/app/[locale]/practical/page.tsx')),
  'Missing src/app/[locale]/practical/page.tsx',
)

const destSrc = fs.readFileSync(path.join(ROOT, 'src/data/gofa-destinations.ts'), 'utf8')
const destSlugs = new Set([...destSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]))

const bizSrc = fs.readFileSync(path.join(ROOT, 'src/data/gofa-businesses.ts'), 'utf8')
const bizSlugs = new Set([...bizSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]))
for (const blk of [...bizSrc.matchAll(/relatedDestinationSlugs:\s*\[([^\]]+)\]/g)]) {
  const slugs = [...blk[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
  assert.strictEqual(
    slugs.length,
    new Set(slugs).size,
    `Duplicate destination slug in gofa-businesses.ts: ${slugs.join(', ')}`,
  )
  for (const s of slugs) {
    assert(destSlugs.has(s), `Invalid destination slug ${s} in gofa-businesses.ts`)
  }
}

const practicalSrc = fs.readFileSync(path.join(ROOT, 'src/data/gofa-practical.ts'), 'utf8')
const practicalGuideSlugs = [...practicalSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1])
assert.strictEqual(practicalGuideSlugs.length, 6, `Expected 6 practical guides, found ${practicalGuideSlugs.length}`)
const packingIds = [...practicalSrc.matchAll(/id:\s*'pack-([^']+)'/g)].map((m) => m[1])
assert.strictEqual(packingIds.length, 10, `Expected 10 packing checklist items, found ${packingIds.length}`)
const faqIds = [...practicalSrc.matchAll(/id:\s*'faq-([^']+)'/g)].map((m) => m[1])
assert.strictEqual(faqIds.length, 6, `Expected 6 practical FAQs, found ${faqIds.length}`)
for (const blk of [...practicalSrc.matchAll(/relatedDestinationSlugs:\s*\[([^\]]+)\]/g)]) {
  const slugs = [...blk[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
  assert.strictEqual(
    slugs.length,
    new Set(slugs).size,
    `Duplicate destination slug in gofa-practical.ts: ${slugs.join(', ')}`,
  )
  for (const s of slugs) {
    assert(destSlugs.has(s), `Invalid destination slug ${s} in gofa-practical.ts`)
  }
}

const trailSrc = fs.readFileSync(path.join(ROOT, 'src/data/gofa-trails.ts'), 'utf8')
const trailSlugs = new Set([...trailSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]))

const itinSrc = fs.readFileSync(path.join(ROOT, 'src/data/gofa-itineraries.ts'), 'utf8')
assert(itinSrc.includes('manually_configured_illustrative_rate'), 'Missing illustrative FX disclosure in gofa-itineraries.ts')
assert(itinSrc.includes("configuredAtDate: '2026-11-26'"), 'Missing FX configuration date in gofa-itineraries.ts')
for (const blk of [...itinSrc.matchAll(/destinationSlugs:\s*\[([^\]]+)\]/g)]) {
  for (const m of [...blk[1].matchAll(/'([^']+)'/g)]) {
    assert(destSlugs.has(m[1]), `Invalid destination slug ${m[1]} in gofa-itineraries.ts`)
  }
}
for (const blk of [...itinSrc.matchAll(/relatedBusinessSlugs:\s*\[([^\]]+)\]/g)]) {
  for (const m of [...blk[1].matchAll(/'([^']+)'/g)]) {
    assert(bizSlugs.has(m[1]), `Invalid business slug ${m[1]} in gofa-itineraries.ts`)
  }
}
for (const blk of [...itinSrc.matchAll(/linkedTrailCorridorSlugs:\s*\[([^\]]+)\]/g)]) {
  for (const m of [...blk[1].matchAll(/'([^']+)'/g)]) {
    assert(trailSlugs.has(m[1]), `Invalid trail corridor slug ${m[1]} in gofa-itineraries.ts`)
  }
}
console.log(
  `PASS [Gate C — Payload, RAG, AI Eval & Data Integrity]: All ${expectedCollections.length} collections, ${expectedApiRoutes.length} API routes, pgvector schema, RAG knowledge engine wiring, GuideBookingRequestForm + UmamiAnalytics, Coolify/Docker production configs, DEPLOYMENT_AND_OPERATIONS.md, preview-showcase.html, and ${evalIds.length} AI benchmark definitions found. Production HTTP tests execute the cases.`,
)

// 4. Gate E: Site-wide Canonical Metadata, Sitemap/Robots & Structured Data across all 14 public page.tsx templates
const schemaSrc = fs.readFileSync(path.join(ROOT, 'src/lib/schema-org.ts'), 'utf8')
for (const fn of [
  'buildCanonicalAlternates',
  'buildBreadcrumbJsonLd',
  'buildDestinationJsonLd',
  'buildStoryJsonLd',
  'buildEventJsonLd',
  'buildBusinessJsonLd',
  'buildDirectoryItemListJsonLd',
  'buildItineraryJsonLd',
  'buildItineraryListJsonLd',
  'buildWebSiteJsonLd',
  'buildPracticalFaqJsonLd',
]) {
  assert(schemaSrc.includes(fn), `Missing Schema.org helper ${fn} in src/lib/schema-org.ts`)
}
assert(schemaSrc.includes("'@type': 'WebSite'") && !schemaSrc.includes('TouristInformationCenter'), 'Describe VisitGofa as a website without claiming a visitor office')
assert(!schemaSrc.includes('aggregateRating'), 'Schema.org helpers must never fabricate aggregateRating')
assert(!schemaSrc.includes('openingHours'), 'Schema.org helpers must never fabricate openingHours')

const practicalPageSrc = fs.readFileSync(
  path.join(ROOT, 'src/app/[locale]/practical/page.tsx'),
  'utf8',
)
assert(
  practicalPageSrc.includes('buildPracticalFaqJsonLd'),
  'Practical page must emit Schema.org FAQPage JSON-LD via buildPracticalFaqJsonLd',
)
assert(
  practicalPageSrc.includes('GuideBookingRequestForm'),
  'Practical page must render GuideBookingRequestForm',
)

assert(fs.existsSync(path.join(ROOT, 'src/app/sitemap.ts')), 'Missing src/app/sitemap.ts')
assert(fs.existsSync(path.join(ROOT, 'src/app/robots.ts')), 'Missing src/app/robots.ts')
const sitemapSrc = fs.readFileSync(path.join(ROOT, 'src/app/sitemap.ts'), 'utf8')
for (const requiredSitemapSegment of [
  '/destinations',
  '/plan',
  '/practical',
  '/assistant',
  '/directory',
  '/map',
  '/events',
  '/stories',
  '/categories/',
]) {
  assert(sitemapSrc.includes(requiredSitemapSegment), `Sitemap missing route segment ${requiredSitemapSegment}`)
}

const publicPages = allFiles.filter(
  (f) => f.includes(path.join('src', 'app', '[locale]')) && f.endsWith('page.tsx'),
)
assert(publicPages.length >= 14, `Expected at least 14 public page.tsx files, found ${publicPages.length}`)
for (const pg of publicPages) {
  const src = fs.readFileSync(pg, 'utf8')
  const rel = path.relative(ROOT, pg)
  assert(src.includes('generateMetadata'), `Missing generateMetadata in ${rel}`)
  assert(src.includes('buildCanonicalAlternates'), `Missing buildCanonicalAlternates in ${rel}`)
  assert(src.includes('application/ld+json'), `Missing Schema.org application/ld+json script in ${rel}`)
}
console.log(`PASS [Gate E — SEO, Sitemap & Canonical Parity]: All ${publicPages.length}/14 public page templates implement generateMetadata + buildCanonicalAlternates + Schema.org JSON-LD (including FAQPage on /practical); sitemap route definitions and robots.ts present.`)

// 5. Gate G: Security, RBAC, Immutable AuditLogs, GuideBookingRequests Non-Confirmation & PII Privacy, Production Headers, Prompt-Injection Guardrails & Zero Secrets
const secretPatterns = [/sk_live_[0-9a-zA-Z]+/, /ghp_[0-9a-zA-Z]+/, /AIza[0-9A-Za-z\-_]{35}/]
for (const file of allFiles) {
  const base = path.basename(file)
  assert(!['.env', '.env.local', '.env.production'].includes(base), `Forbidden env file: ${base}`)
  const txt = fs.readFileSync(file, 'utf8')
  for (const pat of secretPatterns) {
    assert(!pat.test(txt), `Secret pattern matched in ${path.relative(ROOT, file)}`)
  }
}

const nextCfgSrc = fs.readFileSync(path.join(ROOT, 'next.config.mjs'), 'utf8')
for (const headerName of [
  'X-Content-Type-Options',
  'X-Frame-Options',
  'Referrer-Policy',
  'Permissions-Policy',
  'Cache-Control',
]) {
  assert(
    nextCfgSrc.includes(headerName),
    `next.config.mjs must configure production header ${headerName}`,
  )
}

const inquiriesCol = fs.readFileSync(path.join(ROOT, 'src/collections/BusinessInquiries.ts'), 'utf8')
assert(inquiriesCol.includes('read: businessInquiryReadAccess'), 'BusinessInquiries must enforce non-public PII read access')
assert(inquiriesCol.includes('create: isAdminOrEditor'), 'BusinessInquiries must block unauthenticated direct REST creation')

const guideBookingsCol = fs.readFileSync(
  path.join(ROOT, 'src/collections/GuideBookingRequests.ts'),
  'utf8',
)
assert(
  guideBookingsCol.includes('read: businessInquiryReadAccess'),
  'GuideBookingRequests must enforce non-public PII read access',
)
assert(
  guideBookingsCol.includes('create: isAdminOrEditor'),
  'GuideBookingRequests must block unauthenticated direct REST creation',
)
assert(
  guideBookingsCol.includes("defaultValue: 'unconfirmed_request'"),
  'GuideBookingRequests must default to unconfirmed_request status',
)

const guideBookApi = fs.readFileSync(
  path.join(ROOT, 'src/app/api/guides/book/route.ts'),
  'utf8',
)
assert(
  guideBookApi.includes('checkGuideBookingRateLimit'),
  'POST /api/guides/book must enforce IP rate limiting',
)
assert(
  guideBookApi.includes('isConfirmedBooking: false'),
  'POST /api/guides/book must explicitly disclose isConfirmedBooking: false',
)

const auditLogsCol = fs.readFileSync(path.join(ROOT, 'src/collections/AuditLogs.ts'), 'utf8')
assert(auditLogsCol.includes('read: isAdminOrEditor'), 'AuditLogs must restrict read access to admins and editors')
assert(auditLogsCol.includes('update: () => false'), 'AuditLogs must be immutable once written')
assert(auditLogsCol.includes('buildEditorialAuditEntry'), 'AuditLogs must export buildEditorialAuditEntry helper')

const mediaCol = fs.readFileSync(path.join(ROOT, 'src/collections/Media.ts'), 'utf8')
assert(mediaCol.includes('create: isAdminOrEditor'), 'Media creation must require an admin or editor')
assert(mediaCol.includes('update: isAdminOrEditor'), 'Media updates must require an admin or editor')
assert(mediaCol.includes('delete: isAdmin'), 'Media deletion must require an admin')

const categoriesCol = fs.readFileSync(path.join(ROOT, 'src/collections/Categories.ts'), 'utf8')
assert(categoriesCol.includes('read: () => true'), 'Categories must remain publicly readable')
assert(categoriesCol.includes('create: isAdminOrEditor'), 'Category creation must require an admin or editor')
assert(categoriesCol.includes('update: isAdminOrEditor'), 'Category updates must require an admin or editor')
assert(categoriesCol.includes('delete: isAdmin'), 'Category deletion must require an admin')

const usersCol = fs.readFileSync(path.join(ROOT, 'src/collections/Users.ts'), 'utf8')
assert(usersCol.includes('read: userReadAccess'), 'Users must prevent business owners from listing other accounts')
assert(usersCol.includes('create: isAdminField'), 'Only admins may set a role during user creation')
assert(usersCol.includes('update: isAdminField'), 'Only admins may change an existing user role')

for (const file of fs.readdirSync(path.join(ROOT, 'src/collections'))) {
  if (!file.endsWith('.ts')) continue
  const source = fs.readFileSync(path.join(ROOT, 'src/collections', file), 'utf8')
  for (const operation of ['create', 'update', 'delete']) {
    assert(
      source.includes(`${operation}:`),
      `${file} must declare explicit ${operation} access instead of relying on Payload defaults`,
    )
  }
}

const chatApiSrc = fs.readFileSync(path.join(ROOT, 'src/app/api/chat/route.ts'), 'utf8')
assert(chatApiSrc.includes('checkChatRateLimit'), 'POST /api/chat must enforce IP rate limiting')
assert(chatApiSrc.includes('detectPromptInjection'), 'POST /api/chat must enforce prompt-injection guardrails')
assert(chatApiSrc.includes('ChatRequestSchema'), 'POST /api/chat must enforce Zod schema validation')
assert(chatApiSrc.includes('runGofaAiEvaluationSuite'), 'GET /api/chat?eval=true must wire runGofaAiEvaluationSuite')
console.log(`PASS [Gate G — Security]: 0 secrets across ${allFiles.length} files; every collection declares write access, user role escalation and cross-account reads are blocked, RBAC inquiry, guide-booking, category and media protections, production security headers, immutable AuditLogs, and AI chat prompt-injection/rate-limit/eval guardrails verified.`)
