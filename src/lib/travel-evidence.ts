import type { SeasonalWindowKey } from '@/data/gofa-itineraries'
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
  [/\bhotels?\b|ሆቴ(?:ል|ሎች)/, 'hotel'],
  [/\bguest[ -]?houses?\b|የ?እንግዳ\s*ማረፊያ(?:ዎች)?/, 'guesthouse'],
  [/\bcoffee[ -]?houses?\b|ቡና\s*ቤ(?:ት|ቶች)/, 'coffee_house'],
  [/\brestaurants?\b|ምግብ\s*ቤ(?:ት|ቶች)/, 'restaurant'],
]

const businesses: [RegExp, string][] = [
  ...lodgingAndDining,
  [/4x4/, 'transport_4x4'],
  [/\bguides?\b|አስጎብ[ኚኝ](?!\s*ድርጅት)/, 'local_guide'],
  [/tour operator|አስጎብ[ኚኝ]\s*ድርጅት/, 'tour_operator'],
]

const directory = /\bdirectory\b|business listings|የንግድ ዝርዝሮች|ማውጫ/
const lodging = /\b(?:accommodations?|lodging)\b|ማረፊያ(?:ዎች)?/
const asksForService = (text: string) => lodgingAndDining.some(([pattern]) => pattern.test(text))

function requestsDirectory(text: string, browse: boolean) {
  if (directory.test(text) || asksForService(text)) return true
  if (browse && lodging.test(text)) return true
  // Keep general guide and transport topics searchable outside the directory.
  return browse && /\b(?:phone|contact|email|prices?|rates?|costs?|fees?)\b|ስልክ|አድራሻ|ዋጋ|ወጪ/.test(text)
    && businesses.some(([pattern]) => pattern.test(text))
}

// The requested service can precede or follow the trip context in either language.
// Never treat a stop mentioned only in the other clause as a business address.
function directoryScope(query: string, browse: boolean) {
  const clauses = query
    .replace(/^(?:before|after)\s+[^,?]+,\s*/, '')
    .split(/\b(?:before|after|then|en route to|on (?:the|my|our) way to)\b|በፊት|በኋላ|ከዚያ|[?፧።]/)
  const requests = clauses.filter(text => requestsDirectory(text, browse))
  if (requests.length !== 1) return
  const request = requests[0].trim()
  // Search can browse a bare category. Chat must ask which town the visitor means.
  const service = request.replace(directory, '').trim()
  const categoryOnly = !!service && (
    lodgingAndDining.some(([pattern]) => !service.replace(pattern, '').trim()) ||
    (browse && !service.replace(lodging, '').trim())
  )
  if (categoryOnly && !browse) return
  const towns = places.filter(([pattern]) => pattern.test(request))
  const alternatives = request.split(/\bor\b|ወይስ/)
  if (towns.length > 1 || (alternatives.length > 1 && !alternatives.every(asksForService))) return
  const zoneWide = categoryOnly || /\bgofa\b|ጎፋ/.test(request) || /^(?:directory|business listings|ማውጫ|የንግድ ማውጫ)$/.test(request)
  const types = businesses.filter(([pattern]) => pattern.test(request)).map(([, type]) => type)
  // The generic lodging term covers both categories. Keep explicit guesthouses specific.
  if (browse && lodging.test(request) && !types.includes('guesthouse')) {
    types.push('hotel', 'guesthouse')
  }
  return { towns, zoneWide, types }
}

// Match the directory and guide spellings without rewriting visitor or source text.
function normalizePlaces(text: string) {
  return text.toLowerCase().replaceAll('ቡልኪ', 'ቡልቂ').replaceAll('ሜሎ ኮዛ', 'መሎ ኮዛ')
}

function directoryListings(query: string, corpus: GofaKnowledgeChunk[], browse = false) {
  const scope = directoryScope(query, browse)
  if (!scope) return
  const { towns, zoneWide, types } = scope
  // An unfamiliar town must not silently turn into a zone-wide search.
  if (!towns.length && !zoneWide) return []
  return corpus.filter(c => {
    if (c.entityType !== 'business') return false
    if (types.length && !types.includes(String(c.metadata.businessType))) return false
    // Nearby attractions and service areas do not establish a business address.
    const town = normalizePlaces(String(c.metadata.town ?? ''))
    return !towns.length || towns.some(([pattern]) => pattern.test(town))
  })
}

// An empty directory result must stay empty. Only unrelated queries use free text.
export function searchDirectoryListings(query: string, corpus: GofaKnowledgeChunk[]) {
  // In the airport phrase, ማረፊያ does not mean lodging.
  const q = normalizePlaces(query).replace(/(አውሮፕላን|አየር)\s*ማረፊያ/g, '$1')
  if (requestsDirectory(q, true)) return directoryListings(q, corpus, true) ?? []
}

// Search and chat share the same named notes. A national holiday alone
// doesn't locate a celebration in Gofa, and a tasting isn't a climate query.
function culturalNoteSlugs(query: string, browse = false) {
  const q = normalizePlaces(query)
  const slugs: string[] = []
  const sawla = /\bsawla\b|ሳውላ/.test(q)
  const gofa = /\bgofa\b|ጎፋ/.test(q)
  if (sawla && /\bmarkets?\b|ገበያ/.test(q)) {
    slugs.push('sawla-grand-weekly-artisan-and-spice-market')
  }
  if ((gofa || /melo[ -]?koza|መሎ ኮዛ/.test(q)) &&
      /\btastings?\b|ቅምሻ/.test(q) && /\b(?:coffee|honey)\b|ቡና|ማር/.test(q)) {
    slugs.push('melo-koza-forest-coffee-and-honey-harvest-week')
  }
  const meskel = /\bmeskel\b|መስቀል/.test(q)
  const bareHoliday = browse && /^(?:meskel|መስቀል)$/.test(q)
  if (/\b(?:gazze|maskala)\b|ጋዜ(?!ጣ)/.test(q) || bareHoliday || (meskel && (gofa || sawla))) {
    slugs.push('gazze-gofa-cultural-new-year-festival')
  } else if (meskel && !slugs.length) {
    // No local context. Don't turn a question about another celebration into
    // Gofa results through broad festival and market synonyms.
    return []
  }
  return slugs.length ? slugs : undefined
}

export function searchCulturalNotes(query: string, corpus: GofaKnowledgeChunk[]) {
  const allNotes = /^(?:(?:gofa )?events|events in gofa|(?:የ?ጎፋ )?በዓላት)$/.test(query)
  const slugs = culturalNoteSlugs(query, true)
  if (!allNotes && !slugs) return
  return corpus.filter(c => c.entityType === 'event' && (allNotes || slugs?.includes(c.slug)))
}

// Match the planner's existing windows in each language. A month name is
// evidence for a seasonal guide, never a live forecast or a travel date.
const seasonalWindows: [RegExp, SeasonalWindowKey][] = [
  [
    /\b(?:dry season|bega|october|november|december|january|february)\b|በጋ|ጥቅምት|ኅዳር|ህዳር|ታኅሣሥ|ታህሳስ|(?:^|\s)[በየከለ]?ጥር(?=$|[\s።፧?,.])|የካቲት/,
    'dry_highland_peak',
  ],
  [
    /\b(?:shoulder season|belg|march|april|in may|during may|may in|may weather)\b|^may$|በልግ|መጋቢት|ሚያዝያ|ግንቦት/,
    'green_harvest_shoulder',
  ],
  [
    /\b(?:rainy season|wet season|heavy rains?|kiremt|june|july|august|september)\b|ክረምት|የዝናብ ወቅት|ሰኔ|ሐምሌ|ሀምሌ|ነሐሴ|ነሀሴ|መስከረም/,
    'heavy_rains_caution',
  ],
]

const gateways: [RegExp, string][] = [
  [/\b(?:arba[ -]?minch|amh)\b|አርባ\s*ምንጭ/, 'arba-minch-to-sawla'],
  [/\bsodo\b|ሶዶ/, 'wolaita-sodo-to-sawla'],
  [/\b(?:jinka|bco)\b|ጂንካ/, 'jinka-to-sawla-maze'],
]

export function plannerSources(query: string, corpus: GofaKnowledgeChunk[], browse = false) {
  const q = normalizePlaces(query)
  const origins = gateways.filter(([pattern]) => pattern.test(q)).map(([, id]) => id)
  const local = /\bgofa\b|ጎፋ/.test(q) || places.some(([pattern]) => pattern.test(q))
  const windows = seasonalWindows.filter(([pattern]) => pattern.test(q)).map(([, id]) => id)
  const generic = /\bseasons?\b|time of year|ወቅት|ወቅቶች/.test(q)
  // A bare topic is useful for browsing. Don't imply that our local
  // seasonal guidance answers a question about another region.
  if (browse && !local && !origins.length) {
    const bare = /^(?:seasons?|ወቅት|ወቅቶች)$/.test(q) ||
      seasonalWindows.some(([pattern]) => q.replace(pattern, '').trim() === '')
    if (!bare) {
      // A specific window without a local match must not fall back to
      // unrelated results based on common words like "in" and "is".
      if (windows.length) return []
      return
    }
  }
  const seasonal = (local || browse || origins.length > 0) && (windows.length > 0 || generic)
  if (!origins.length && !seasonal) return
  return corpus.filter(c =>
    (c.entityType === 'gateway_corridor' && origins.includes(c.slug)) ||
    (c.entityType === 'seasonal_guide' && seasonal &&
      (!windows.length || windows.some(id => id === c.slug))) ||
    // The month-by-month page shows every season, so it answers any of them.
    (c.entityType === 'page' && c.slug === 'when-to-go' && seasonal),
  )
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

  const notes = culturalNoteSlugs(q) ?? []
  const sources = notes.length ? undefined : plannerSources(q, corpus)
  if (gofa && /4x4/.test(q) && !isDirectoryQuestion && !booking && !sources?.length) {
    select('overland-and-airport-transport-corridors')
  } else if (isDirectoryQuestion) {
    const listings = directoryListings(q, corpus)
    if (!listings) return { chunks, booking, route, clarifyTown: true }
    chunks.push(...listings)
    // Avoid falling through to a destination page when the directory has no match.
    return { chunks, booking, route, live, directoryMiss: !chunks.length }
  } else if (booking) {
    select('tourism-bureau-registration-and-safety')
  } else {
    for (const [pattern, slug] of practical) if (pattern.test(q)) select(slug)
  }

  if (!chunks.length && !booking) {
    if (sources) chunks.push(...sources)
    if (gofa && /airport|አውሮፕላን/.test(q) && !chunks.some(c => c.entityType === 'gateway_corridor'))
      select('overland-and-airport-transport-corridors')
    for (const slug of notes) select(slug)
    if (!notes.length) {
      if (/melo[ -]?koza.*coffee|መሎ ኮዛ.*ቡና/.test(q))
        select('forest-coffee-korarima-and-white-honey-of-melo-koza')
    }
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
