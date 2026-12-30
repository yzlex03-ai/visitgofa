// node --import tsx scripts/ci/search-metadata.cjs [--release-fixture]
// The optional mode expects a separate production build with both public
// origins set to the reserved fixture below. All HTTP stays on loopback.
const assert = require('node:assert/strict')
const fixture = 'https://visitgofa-release.test'
const release = process.argv[2] === '--release-fixture'

// Isolated test process only. Always exercise the opt-in branch of the actual
// sitemap and schema helpers, even when Actions serves the private build.
process.env.NEXT_PUBLIC_SERVER_URL = fixture
process.env.NEXT_PUBLIC_VERIFIED_ORIGIN = fixture
const { verifiedOrigin } = require('../../src/lib/search-policy.ts')
const schema = require('../../src/lib/schema-org.ts')
const { GOFA_BUSINESSES } = require('../../src/data/gofa-businesses.ts')
const { GOFA_EVENTS } = require('../../src/data/gofa-stories-events.ts')
const { PHOTO_CREDIT } = require('../../src/data/gofa-photos.ts')
const { getDestinationBySlug } = require('../../src/data/gofa-destinations.ts')
const sitemap = require('../../src/app/sitemap.ts').default()
const { buildLlmsTxt } = require('../../src/lib/llms-txt.ts')
const { GOFA_DESTINATIONS } = require('../../src/data/gofa-destinations.ts')
const { GOFA_STORIES } = require('../../src/data/gofa-stories-events.ts')
const locales = ['en', 'am']

function checkPolicy() {
  for (const url of [undefined, '', 'invalid', 'http://example.test', 'https://localhost',
    'https://127.0.0.1', 'https://user@example.test', fixture + '/en', fixture + '?q=1', fixture + '#am']) {
    assert.equal(verifiedOrigin(url, url), undefined)
  }
  assert.equal(verifiedOrigin(fixture), undefined)
  assert.equal(verifiedOrigin(fixture, 'https://other.test'), undefined)
  assert.equal(verifiedOrigin(fixture, fixture), fixture)
  assert.equal(require('../../src/app/robots.ts').default().sitemap, fixture + '/sitemap.xml')

  const partner = { ...GOFA_BUSINESSES[0], slug: 'fixture', recordType: 'verified_partner', verificationStatus: 'bureau_verified' }
  const excluded = [...GOFA_BUSINESSES, { ...partner, recordType: 'sample_test_record' },
    { ...partner, verificationStatus: 'pending_review' }, { ...partner, verificationStatus: 'suspended' }]
  const event = { ...GOFA_EVENTS[0], scheduleVerified: true, startDate: '2030-06-01', endDate: '2030-06-02' }
  const before = new Date('2030-06-02T20:59:59Z')
  for (const locale of locales) {
    for (const biz of excluded) assert.equal(schema.buildBusinessJsonLd(biz, locale), null)
    const list = schema.buildDirectoryItemListJsonLd([...excluded, partner], locale)
    assert.equal(list.numberOfItems, 1)
    assert.equal(list.itemListElement[0].url, schema.buildBusinessJsonLd(partner, locale).url)
    assert.equal(schema.buildEventJsonLd(event, locale, before)['@type'], 'Event')
    assert.equal(schema.buildEventJsonLd(event, locale, new Date('2030-06-02T21:00:00Z')), null)
    for (const change of [{ scheduleVerified: false }, { startDate: '2030-02-31' }, { startDate: '2030-06-03' }]) {
      assert.equal(schema.buildEventJsonLd({ ...event, ...change }, locale, before), null)
    }
  }
}

async function get(path) {
  const response = await fetch('http://127.0.0.1:3100' + path, {
    redirect: 'error', signal: AbortSignal.timeout(15000),
  })
  assert.equal(response.status, 200, path)
  assert.doesNotMatch(response.headers.get('link') || '', /hreflang/i, path)
  return response.text()
}

async function checkPage(path, sample) {
  const html = await get(path)
  const locale = path.slice(1, 3)
  const labels = require('../../messages/' + locale + '.json')
  const indexable = release && !sample
  const meta = html.match(/<(?:meta|link) [^>]*>|<title>.*?<\/title>/gi).join('\n')
  assert.match(meta, /<title>[^<]+VisitGofa/, path)
  assert.match(meta, /name="description" content="[^"]+"/, path)
  assert.equal(/name="robots" content="[^"]*noindex/.test(meta), !indexable, path)
  const links = meta.split('\n').filter(tag => /rel="(canonical|alternate)"/.test(tag))
  assert.equal(links.length, indexable ? 4 : 0, path)
  if (indexable) {
    assert(links.some(tag => tag.includes('rel="canonical"') && tag.includes('href="' + fixture + path + '"')), path)
    for (const lang of [...locales, 'x-default']) {
      const url = fixture + '/' + (lang === 'x-default' ? 'en' : lang) + path.slice(3)
      assert(links.some(tag => tag.toLowerCase().includes('hreflang="' + lang + '"') && tag.includes('href="' + url + '"')), path)
    }
  }
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]))
  const json = JSON.stringify(data)
  const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ').replaceAll('&amp;', '&')
  assert.doesNotMatch(meta + json + visible, /visitgofa\.com|official tourism|touristinformationcenter|tourism bureau (?:desk|verification)|የጎፋ ዞን ባህል እና ቱሪዝም መምሪያ/i, path)
  assert.doesNotMatch(json, /"(@type|eventStatus)":"(LocalBusiness|Hotel|LodgingBusiness|Restaurant|CafeOrCoffeeShop|TravelAgency|Store|Event|https:\/\/schema.org\/EventScheduled)"|\/directory\/sample-/, path)
  if (sample) {
    assert.equal(data.length, 0, path)
    assert(html.includes(labels.Directory.badgeSample) && !html.includes('<form'), path)
  } else {
    assert(data.length > 0, path)
  }
  if (path.length === 3 || path.endsWith('/search')) {
    assert.match(json, /"@type":"WebSite"/)
    assert.doesNotMatch(json, /"@type":"SearchAction"|search_term_string/, path)
  }
  if (path.includes('/destinations/')) assert.match(json, /TouristDestination.*subjectOf/)
  // Structured data repeats only what the page shows: no ratings, reviews or
  // contact details, and every photo, credit and fact is on the page itself.
  if (!path.includes('/directory/')) {
    assert.doesNotMatch(json, /aggregateRating|"review"|"telephone"|"email"|"priceRange"/, path)
  }
  if (path.includes('/destinations/')) {
    const place = data.flat().find(d => Array.isArray(d['@type']) && d['@type'].includes('TouristAttraction'))
    assert.equal(place.inLanguage, locale, path)
    assert(visible.includes(place.name) && visible.includes(place.description), path)
    assert(place.containedInPlace && visible.includes(place.address.addressLocality), path)
    // This place's own photos on the page (other places' cards may show theirs).
    const slug = path.split('/').pop()
    const shown = new Set([...html.matchAll(/<img[^>]* src="(\/photos\/[^"\/]+\/[^"]+\.jpg)"/g)]
      .map(m => m[1]).filter(src => src.startsWith('/photos/' + slug + '/')))
    assert.deepEqual(new Set((place.image ?? []).map(image => new URL(image.contentUrl, fixture).pathname)), shown, path + ' photos')
    for (const image of place.image ?? []) {
      assert.equal(image.creditText, PHOTO_CREDIT[locale], path)
      assert(html.includes('src="' + new URL(image.contentUrl, fixture).pathname + '"'), image.contentUrl)
      assert(html.includes('href="' + image.isBasedOn.replaceAll('&', '&amp;') + '"'), image.isBasedOn)
      assert(visible.includes(image.caption) || html.includes('alt="' + image.caption.replaceAll('"', '&quot;') + '"'), image.caption)
    }
    // A Wikipedia link is shown on the page, marked as not a source.
    const dest = getDestinationBySlug(slug)
    assert.deepEqual(place.sameAs ?? [], (dest.sameAs ?? []).map(link => link.url), path + ' sameAs')
    for (const url of place.sameAs ?? []) {
      assert.match(url, /^https:\/\/en\.wikipedia\.org\/wiki\/[^/?#]+$/, url)
      assert(html.includes('href="' + url + '"') && visible.includes(labels.Destination.sameAs), url)
    }
    for (const fact of place.additionalProperty ?? []) {
      assert(visible.includes(fact.name) && visible.includes(fact.value), path + ' ' + fact.name)
    }
  }
  if (path.endsWith('/areas')) {
    const list = data.flat().find(d => d['@type'] === 'ItemList')
    assert.equal(list.inLanguage, locale)
    assert.equal(list.numberOfItems, list.itemListElement.length)
    const places = list.itemListElement.flatMap(({ item }) => item.containsPlace)
    assert.equal(new Set(places.map(p => p.url)).size, places.length, 'a place listed twice')
    for (const { item } of list.itemListElement) {
      assert(visible.includes(item.name), item.name)
      for (const placeRef of item.containsPlace) {
        assert(visible.includes(placeRef.name) && html.includes('href="' + new URL(placeRef.url, fixture).pathname + '"'), placeRef.url)
      }
    }
  }
  if (path.includes('/stories/')) assert.match(json, /"@type":"Article"/)
  if (path.endsWith('/plan')) assert.match(json, /"@type":"FAQPage"/)
  if (path.endsWith('/events')) {
    assert(visible.includes(labels.Events.unconfirmed))
    for (const ev of GOFA_EVENTS) {
      assert(visible.includes(ev.title[locale]), ev.slug)
      // An event with no date yet leaves its date fields empty, and an empty string can't leak.
      for (const field of [ev.startDate, ev.endDate, ev.seasonWindow[locale], ev.venueName[locale]].filter(Boolean)) {
        assert(!visible.includes(field), field)
      }
    }
  }
}

// llms.txt points AI assistants to the same English pages as the sitemap,
// by their own titles, and only once the site has a verified public address.
async function checkLlmsTxt(urls) {
  const text = buildLlmsTxt(fixture)
  const links = [...text.matchAll(/^- \[([^\]\n]+)\]\((\S+)\): \S.*$/gm)]
  assert.equal(links.length, text.split('\n').filter(l => l.startsWith('- ')).length, 'llms.txt has a malformed list line')
  assert.match(text, /^# \S.*\n\n> \S/)
  assert.doesNotMatch(text, /visitgofa\.com|\/directory\/|sample-/i)
  const linked = links.map(m => m[2])
  assert.equal(new Set(linked).size, linked.length, 'llms.txt lists a page twice')
  for (const url of linked) assert(urls.includes(url) && url.startsWith(fixture + '/en/'), url)
  for (const slug of GOFA_DESTINATIONS.map(d => '/destinations/' + d.slug).concat(GOFA_STORIES.map(s => '/stories/' + s.slug))) {
    assert(linked.includes(fixture + '/en' + slug), slug)
  }
  const response = await fetch('http://127.0.0.1:3100/llms.txt', { redirect: 'error', signal: AbortSignal.timeout(15000) })
  assert.equal(response.status, release ? 200 : 404)
  assert.match(response.headers.get('content-type') || '', /^text\/plain/)
  if (release) assert.equal(await response.text(), text)
  return linked.length
}

async function run() {
  checkPolicy()
  const robots = await get('/robots.txt')
  const xml = await get('/sitemap.xml')
  assert.match(xml, /<urlset\b/)
  assert.doesNotMatch(xml + robots, /visitgofa\.com|\/directory\/sample-/i)
  const urls = sitemap.map(entry => entry.url)
  // 38 pages in each language: 17 main pages, 15 places, 3 itineraries and 3 shown stories.
  assert.equal(new Set(urls).size, 76)
  assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), release ? urls : [])
  if (release) {
    assert(robots.includes('Sitemap: ' + fixture + '/sitemap.xml'))
    assert.equal((xml.match(/<xhtml:link/g) || []).length, urls.length * 2)
  } else {
    assert.match(robots, /^Disallow: \/$/m)
    assert.doesNotMatch(robots, /Sitemap:|Host:/i)
    assert.doesNotMatch(xml, /<url>|<xhtml:link/)
  }
  for (const { url, alternates } of sitemap) {
    const path = new URL(url).pathname
    assert.equal(url, fixture + path)
    assert(!path.includes('/directory/'), path)
    for (const locale of locales) {
      const other = fixture + '/' + locale + path.slice(3)
      assert.equal(alternates.languages[locale], other)
      assert(urls.includes(other))
    }
    await checkPage(path, false)
  }
  const llmsPages = await checkLlmsTxt(urls)
  for (const locale of locales) {
    for (const biz of GOFA_BUSINESSES) await checkPage('/' + locale + '/directory/' + biz.slug, true)
    const { results } = JSON.parse(await get('/api/search?type=event&locale=' + locale))
    assert.equal(results.length, GOFA_EVENTS.length)
    for (const result of results) {
      assert.equal(result.verificationStatus, 'schedule_not_provided')
      assert.doesNotMatch(JSON.stringify(result.metadata), /startDate|endDate/)
    }
  }
  console.log('Search metadata passed', release ? 'synthetic release' : 'private',
    urls.length, 'guide routes,', GOFA_BUSINESSES.length * 2, 'noindex demos, zero sample sitemap entries, business entities or scheduled events;',
    'llms.txt lists', llmsPages, 'pages', release ? 'and is served' : 'and stays unserved')
}

run().catch(error => {
  console.error(error)
  process.exitCode = 1
})
