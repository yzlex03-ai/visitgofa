import type { GofaKnowledgeChunk } from './rag'

// Free-text search can suggest loosely related pages. An answer needs positive
// evidence for its topic, even when the form also supplies a default trip length.
const meloKoza = 'melo-koza-omo-gorge-escarpment'
const places: [RegExp, string][] = [
  [/\bmaze\b|hartebeest|ማዜ|ቆርኪ/, 'maze-valley-wildlife-corridor-zala'],
  [/\b(?:bulki|geze[i]? gofa)\b|ቡልቂ|ገዜ ጎፋ/, 'bulki-and-gezei-gofa-cloud-ridges'],
  [/\boyda\b|ኦይዳ/, 'oyda-cultural-villages-and-terraces'],
  [/\bmelo[ -]?koza\b|መሎ ኮዛ/, meloKoza],
  [/\blote\b|royal court|ሎቴ|ንጉሣዊ/, 'ancient-gofa-royal-hilltop-heritage'],
  [/\bsawla\b|ሳውላ/, 'sawla-highland-skyline-and-market'],
]

const practical: [RegExp, string][] = [
  [/photo|camera|drone|etiquette|ፎቶ|ድሮን|ስነ-ምግባር/, 'cultural-etiquette-and-photography-consent'],
  [/\bpack(ing)?\b|clothing|layers|አልባሳት|ቁሳቁሶች/, 'packing-checklist-highlands-and-savanna'],
  [
    /\batm\b|cash|telebirr|mobile payment|ኤቲኤም|ጥሬ ገንዘብ|ቴሌብር|ክፍያ/,
    'banking-telebirr-and-mobile-connectivity',
  ],
]

const lodgingAndDining: [RegExp, string][] = [
  [/\bhotels?\b|ሆቴ[ልሎ]/, 'hotel'],
  [/\bguest[ -]?houses?\b|እንግዳ\s*ማረፊያ/, 'guesthouse'],
  [/\bcoffee[ -]?houses?\b|ቡና\s*ቤ[ትቶ]/, 'coffee_house'],
  [/\brestaurants?\b|ምግብ\s*ቤት/, 'restaurant'],
]

const businesses: [RegExp, string][] = [
  ...lodgingAndDining,
  [/4x4/, 'transport_4x4'],
  [/guides?\b|አስጎብ[ኚኝ]/, 'local_guide'],
  [/tour operator|አስጎብኝ ድርጅት/, 'tour_operator'],
]

const directory = /\bdirectory\b|business listings|የንግድ ዝርዝሮች|ማውጫ/
const asksForService = (text: string) => lodgingAndDining.some(([pattern]) => pattern.test(text))

// The requested service can precede or follow the trip context in either language.
// Never treat a stop mentioned only in the other clause as a business address.
function directoryScope(query: string) {
  const clauses = query
    .replace(/^(?:before|after)\s+[^,?]+,\s*/, '')
    .split(/\b(?:before|after|then|en route to|on (?:the|my|our) way to)\b|በፊት|በኋላ|ከዚያ|[?፧።]/)
  const requests = clauses.filter(text => directory.test(text) || asksForService(text))
  if (requests.length !== 1) return
  const request = requests[0].trim()
  // A category alone gives us no town to look up.
  const service = request.replace(directory, '').trim()
  if (service && lodgingAndDining.some(([pattern]) => !service.replace(pattern, '').trim())) return
  const towns = places.filter(([pattern]) => pattern.test(request))
  const alternatives = request.split(/\bor\b|ወይስ/)
  if (towns.length > 1 || (alternatives.length > 1 && !alternatives.every(asksForService))) return
  const zoneWide = /\bgofa\b|ጎፋ/.test(request) || /^(?:directory|business listings|ማውጫ|የንግድ ማውጫ)$/.test(request)
  const types = businesses.filter(([pattern]) => pattern.test(request)).map(([, type]) => type)
  return { towns, zoneWide, types }
}

// Match the directory and guide spellings without rewriting visitor or source text.
function normalizePlaces(text: string) {
  return text.toLowerCase().replaceAll('ቡልኪ', 'ቡልቂ').replaceAll('ሜሎ ኮዛ', 'መሎ ኮዛ')
}

export function travelEvidence(query: string, corpus: GofaKnowledgeChunk[], defaultDays = 4) {
  const q = normalizePlaces(query)
  const chunks: GofaKnowledgeChunk[] = []
  const select = (slug: string) => {
    const match = corpus.find((c) => c.slug === slug)
    if (match && !chunks.includes(match)) chunks.push(match)
  }
  const local = places.filter(([pattern]) => pattern.test(q)).map(([, slug]) => slug)
  const gofa = local.length > 0 || /\bgofa\b|ጎፋ/.test(q)
  const booking =
    /\b(?:book(?:ed|ing)?|reservations?|scout|bureau|accredited|register|guides?)\b|አስጎብ[ኚኝ]|ስካውት|መምሪያ|ቦታ ማስያዝ|ምዝገባ/.test(
      q,
    )
  const route =
    /\b(?:gpx|km|kilomet(?:er|re)s?|distance|hours?|minutes?|miles?|elevation|trek|hike|trail|driving|route|directions)\b|how (?:long|far)|travel time|ርቀት|ኪሎ|ሰዓት|ደቂቃ|መንገድ|የእግር ጉዞ/.test(
      q,
    )
  const live =
    /\b(?:today|tonight|tomorrow|now|current|live|weather|forecast|phone|contact|address|availability|available|open|prices?|fees?|fares?|schedule|confirmed|tickets?|costs?|exact|coordinates)\b|ዛሬ|ነገ|ወቅታዊ|አየር ሁኔታ|ስልክ|አድራሻ|ክፍት|ዋጋ|ተረጋግጧል/.test(
      q,
    )
  const duration = q.match(
    /\b(\d+|two|four|seven)[ -]?days?\b|(\d+|ሁለት|አራት|ሰባት)\s*ቀን|(?:የ)?(\d+|ሁለት|አራት|ሰባት)\s*ቀናት/,
  )
  const names: Record<string, number> = { two: 2, four: 4, seven: 7, ሁለት: 2, አራት: 4, ሰባት: 7 }
  const value = duration?.slice(1).find(Boolean)
  const days = value ? (names[value] ?? Number(value)) : defaultDays
  const plan = /\bitinerar(?:y|ies)\b|trip plan|መርሐ[- ]ግብር|ጉዞ ዕቅድ|ጉዞ እቅድ/.test(q)
  const budget =
    /\bbudget\b|trip cost|በጀት|የጉዞ ወጪ/.test(q) ||
    ((plan || duration) && /\bcost|how much|ወጪ|ስንት ብር/.test(q))
  const isDirectoryQuestion = directory.test(q) || asksForService(q)
  const wantsPlan =
    (gofa ||
      /^(?:(?:a |my )?(?:trip |travel )?(?:budget|itinerary)|(?:የጉዞ )?በጀት)[?፧ ]*$/.test(q)) &&
    (plan || budget || (!!duration && gofa)) &&
    (!route || (plan && !/gpx|distance|how far|how long|ርቀት|ሰዓት/.test(q))) &&
    !booking && !isDirectoryQuestion

  // The district guide is the source for both sites. Toba alone is ambiguous.
  const toba = /\btoba\b|ቶባ/.test(q) && !/\b(?:lake|indonesia)\b|ሐይቅ|ሀይቅ|ኢንዶኔዥያ/.test(q)
  const tobaSite = /\bturmo\b|ቱርሞ/.test(q) ||
    (toba && (local.includes(meloKoza) || /\b(?:kebele|waterfalls?|cave)\b|ቀበሌ|ፏፏቴ|ዋሻ/.test(q)))
  if (tobaSite && !isDirectoryQuestion) {
    select(meloKoza)
    return { chunks, booking, route, tobaSite }
  }

  if (wantsPlan) {
    const itinerary = corpus.find(
      (c) => c.entityType === 'itinerary' && c.metadata.durationDays === days,
    )
    if (itinerary) chunks.push(itinerary)
    return { chunks, live, route, budgetDays: budget && itinerary ? days : undefined }
  }

  if (gofa && /4x4/.test(q) && !isDirectoryQuestion && !booking) {
    select('overland-and-airport-transport-corridors')
  } else if (isDirectoryQuestion) {
    const scope = directoryScope(q)
    if (!scope) return { chunks, booking, route, clarifyTown: true }
    const { towns, zoneWide, types } = scope
    // An unfamiliar town must not silently turn into a zone-wide search.
    if (!towns.length && !zoneWide) return { chunks, booking, route, live, directoryMiss: true }
    for (const c of corpus) {
      if (c.entityType !== 'business') continue
      if (types.length && !types.includes(String(c.metadata.businessType))) continue
      // Nearby attractions and service areas do not establish a business address.
      const town = normalizePlaces(String(c.metadata.town ?? ''))
      if (towns.length && !towns.some(([pattern]) => pattern.test(town))) continue
      chunks.push(c)
    }
    // Avoid falling through to a destination page when the directory has no match.
    return { chunks, booking, route, live, directoryMiss: !chunks.length }
  } else if (booking) {
    select('tourism-bureau-registration-and-safety')
  } else {
    for (const [pattern, slug] of practical) if (pattern.test(q)) select(slug)
  }

  if (!chunks.length && !booking) {
    if (/arba minch|\bamh\b|አርባ ምንጭ/.test(q)) select('arba-minch-to-sawla')
    if (/\bsodo\b|ሶዶ/.test(q)) select('wolaita-sodo-to-sawla')
    if (/\bjinka\b|ጂንካ/.test(q)) select('jinka-to-sawla-maze')
    if (gofa && /airport|አውሮፕላን/.test(q) && !chunks.length)
      select('overland-and-airport-transport-corridors')
    if (gofa && /season|time of year|ወቅት/.test(q)) select('dry_highland_peak')
    if (/sawla.*market|ሳውላ.*ገበያ/.test(q)) select('sawla-grand-weekly-artisan-and-spice-market')
    if (/melo[ -]?koza.*coffee|መሎ ኮዛ.*ቡና/.test(q))
      select('forest-coffee-korarima-and-white-honey-of-melo-koza')
    if (/gazze|maskala|meskel|ጋዜ|መስቀል/.test(q)) select('gazze-gofa-cultural-new-year-festival')
    if (/dunguze|ዱንጉዜ/.test(q)) select('dunguze-threads-of-identity-in-gofa')
    if (!chunks.length) {
      if (route && local.length > 1) {
        const trail = corpus.find(
          (c) =>
            c.entityType === 'trail' &&
            local.every(
              (slug) => Array.isArray(c.metadata.areas) && c.metadata.areas.includes(slug),
            ),
        )
        if (trail) chunks.push(trail)
      }
      for (const slug of local) select(slug)
    }
  }

  return { chunks, booking, route, live }
}
