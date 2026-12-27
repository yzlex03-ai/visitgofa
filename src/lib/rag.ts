import { plannerSources, searchCulturalNotes, searchDirectoryListings } from './travel-evidence'
import {
  GOFA_CATEGORIES,
  GOFA_DESTINATIONS,
  tField,
} from '@/data/gofa-destinations'
import {
  BUSINESS_CATEGORIES,
  GOFA_BUSINESSES,
} from '@/data/gofa-businesses'
import {
  GOFA_CURATED_ITINERARIES,
  GOFA_GATEWAY_CORRIDORS,
  GOFA_SEASONAL_GUIDES,
  PLANNER_CAUTIONS,
} from '@/data/gofa-itineraries'
import { GOFA_TRAIL_CORRIDORS, TRAIL_CAUTION } from '@/data/gofa-trails'
import { GOFA_EVENTS, GOFA_STORIES } from '@/data/gofa-stories-events'
import { GOFA_PRACTICAL_GUIDES, type PracticalGuideTopic } from '@/data/gofa-practical'
import { SITE_PAGES, sitePageText } from '@/data/gofa-site-pages'
import type { AppLocale } from '@/i18n/routing'

export type KnowledgeEntityType =
  | 'destination'
  | 'category'
  | 'itinerary'
  | 'business'
  | 'trail'
  | 'seasonal_guide'
  | 'gateway_corridor'
  | 'story'
  | 'event'
  | 'practical_guide'
  | 'page'

export type KnowledgeProvenanceType =
  | 'cultural_note'
  | 'editorial_verified'
  | 'sample_test_record'
  | 'planning_estimate'

export interface GofaKnowledgeChunk {
  id: string
  entityType: KnowledgeEntityType
  slug: string
  locale: AppLocale
  title: string
  summary: string
  contentText: string
  canonicalPath: string
  recordType: KnowledgeProvenanceType
  verificationStatus: string
  keywords: string[]
  metadata: Record<string, string | number | boolean | string[]>
}

export interface KnowledgeSearchResult {
  chunk: GofaKnowledgeChunk
  score: number
  matchedTerms: string[]
}

/**
 * Sanitizes visitor search queries and chat prompts against XSS, HTML injection,
 * and control characters while preserving Ethiopic (Ge'ez) Unicode script (\u1200-\u137F).
 */
export function sanitizeAssistantInput(raw: string): string {
  return raw
    .replace(/<[^>]*>?/gm, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}


// Only index synonyms with the guide that actually covers that topic.
const practicalKeywords: Record<PracticalGuideTopic, string[]> = {
  transport_and_roads: ['transport', 'roads', 'airport', 'ትራንስፖርት', 'መንገድ', 'አውሮፕላን'],
  altitude_and_health: ['altitude', 'health', 'ከፍታ', 'ጤና'],
  cultural_etiquette: [
    'etiquette', 'photography', 'camera', 'consent', 'drone',
    'ስነ-ምግባር', 'ፎቶግራፍ', 'ፈቃድ', 'ድሮን',
  ],
  money_and_connectivity: ['atm', 'telebirr', 'cash', 'mobile payment', 'ኤቲኤም', 'ቴሌብር', 'ባንክ', 'ጥሬ ገንዘብ', 'ክፍያ'],
  packing_and_gear: ['packing', 'clothing', 'layers', 'ቁሳቁሶች', 'አልባሳት'],
  bureau_and_safety: [
    'safety', 'scout', 'ranger', 'accredited', 'bureau', 'unconfirmed', 'booking',
    'ደህንነት', 'ስካውት', 'መምሪያ', 'እውቅና', 'ምዝገባ',
  ],
}

let cachedCorpus: GofaKnowledgeChunk[] | null = null

/**
 * Builds the complete bilingual (`en` + `am`) grounded knowledge corpus across all
 * 43 verified Gofa Zone entities (86 localized documents).
 */
export function buildGofaKnowledgeCorpus(): GofaKnowledgeChunk[] {
  if (cachedCorpus) return cachedCorpus

  const chunks: GofaKnowledgeChunk[] = []
  const locales: AppLocale[] = ['en', 'am']

  for (const locale of locales) {
    // 1. Destinations
    for (const dest of GOFA_DESTINATIONS) {
      const title = tField(dest.title, locale)
      const summary = tField(dest.summary, locale)
      const woreda = tField(dest.woreda, locale)
      const story = dest.story.map(paragraph => tField(paragraph, locale)).join(' ')
      const highlights = dest.highlights.map((h) => tField(h, locale)).join(' | ')
      const activities = dest.activities.map((a) => tField(a, locale)).join(' | ')
      const tips = dest.practicalTips.map((p) => tField(p, locale)).join(' | ')

      chunks.push({
        id: `destination:${dest.slug}:${locale}`,
        entityType: 'destination',
        slug: dest.slug,
        locale,
        title,
        summary,
        contentText: `${title} (${woreda}). ${summary} ${story} Highlights: ${highlights}. Activities: ${activities}. Tips: ${tips}`,
        canonicalPath: `/${locale}/destinations/${dest.slug}`,
        recordType: 'editorial_verified',
        verificationStatus: 'source_reviewed',
        keywords: [
          dest.slug,
          dest.category,
          title.toLowerCase(),
          woreda.toLowerCase(),
        ],
        metadata: {
          category: dest.category,
          tips,
          woreda,
          sources: dest.sources.map(source => source.url),
        },
      })
    }

    // 2. 5 Categories
    for (const cat of GOFA_CATEGORIES) {
      const title = tField(cat.title, locale)
      const summary = tField(cat.description, locale)
      chunks.push({
        id: `category:${cat.slug}:${locale}`,
        entityType: 'category',
        slug: cat.slug,
        locale,
        title,
        summary,
        contentText: `${title} — ${tField(cat.subtitle, locale)}. ${summary} (${tField(cat.highlightStat, locale)})`,
        canonicalPath: `/${locale}/things-to-do?interest=${cat.slug}`,
        recordType: 'editorial_verified',
        verificationStatus: 'verified',
        keywords: [cat.slug, title.toLowerCase()],
        metadata: {
          highlightStat: tField(cat.highlightStat, locale),
        },
      })
    }

    // 3. 3 Curated Multi-Day Itineraries (2-day, 4-day, 7-day)
    for (const itin of GOFA_CURATED_ITINERARIES) {
      const title = tField(itin.title, locale)
      const summary = tField(itin.summary, locale)
      const stagesText = itin.dailyStages
        .map(
          (st) =>
            `Day ${st.dayNumber}: ${tField(st.stageTitle, locale)} (${tField(st.overnightBase, locale)})`,
        )
        .join(' ; ')

      chunks.push({
        id: `itinerary:${itin.slug}:${locale}`,
        entityType: 'itinerary',
        slug: itin.slug,
        locale,
        title,
        summary,
        contentText: `${title} (${itin.durationDays} days). ${summary} Stages: ${stagesText}. Illustrative non-binding mid-range estimate: ETB ${itin.illustrativeDefaultBudget.estimatedPerPersonEtb.toLocaleString()} (≈ USD $${itin.illustrativeDefaultBudget.estimatedPerPersonUsd}) per person at 1 USD = ${itin.illustrativeDefaultBudget.illustrativeExchangeRateEtbPerUsd} ETB (configured ${itin.illustrativeDefaultBudget.exchangeRateConfigDate}).`,
        canonicalPath: `/${locale}/plan/${itin.slug}`,
        recordType: 'planning_estimate',
        verificationStatus: 'estimate_disclosed',
        keywords: [
          itin.slug,
          `${itin.durationDays} day`,
          `${itin.durationDays}-day`,
          `${itin.durationDays} ቀናት`,
          itin.travelStyle,
          'itinerary',
          'budget',
          'plan',
          'መርሐ-ግብር',
          'በጀት',
        ],
        metadata: {
          durationDays: itin.durationDays,
          estimatedPerPersonEtb:
            itin.illustrativeDefaultBudget.estimatedPerPersonEtb,
          estimatedPerPersonUsd:
            itin.illustrativeDefaultBudget.estimatedPerPersonUsd,
          isEstimateOnly: true,
        },
      })
    }

    // 4. 8 Local Directory Businesses (explicitly preserving sample_test_record provenance)
    for (const biz of GOFA_BUSINESSES) {
      const title = tField(biz.name, locale)
      const summary = tField(biz.tagline, locale)
      const desc = tField(biz.description, locale)
      const town = tField(biz.town, locale)
      const woreda = tField(biz.woreda, locale)
      const catMeta = BUSINESS_CATEGORIES.find((c) => c.slug === biz.businessType)
      const catLabel = catMeta ? tField(catMeta.label, locale) : biz.businessType
      const services = biz.servicesOffered.map((s) => tField(s, locale)).join(', ')

      chunks.push({
        id: `business:${biz.slug}:${locale}`,
        entityType: 'business',
        slug: biz.slug,
        locale,
        title,
        summary,
        contentText: `${title} (${catLabel} in ${town}, ${woreda}) [Record Type: ${biz.recordType}, Verification: ${biz.verificationStatus}]. ${summary} ${desc} Services: ${services}.`,
        canonicalPath: `/${locale}/directory/${biz.slug}`,
        recordType:
          biz.recordType === 'sample_test_record'
            ? 'sample_test_record'
            : 'editorial_verified',
        verificationStatus: biz.verificationStatus,
        keywords: [
          biz.slug,
          biz.businessType,
          title.toLowerCase(),
          town.toLowerCase(),
          woreda.toLowerCase(),
          catLabel.toLowerCase(),
          'directory',
          'ማውጫ',
        ],
        metadata: {
          businessType: biz.businessType,
          town,
          woreda,
          ...(biz.recordType === 'sample_test_record' ? {} : { priceBand: biz.priceBand }),
          recordType: biz.recordType,
          verificationStatus: biz.verificationStatus,
        },
      })
    }

    // 5. Illustrative regions on the visitor map
    for (const trail of GOFA_TRAIL_CORRIDORS) {
      const title = tField(trail.name, locale)
      const summary = tField(trail.summary, locale)
      chunks.push({
        id: `trail:${trail.slug}:${locale}`,
        entityType: 'trail',
        slug: trail.slug,
        locale,
        title,
        summary,
        contentText: `${title}. ${summary}`,
        canonicalPath: `/${locale}/map#${trail.slug}`,
        recordType: 'planning_estimate',
        verificationStatus: 'illustrative_only',
        keywords: [
          trail.slug,
          trail.mode,
          'trail',
          'trek',
          'corridor',
          'map',
          'የእግር ጉዞ',
          'ካርታ',
        ],
        metadata: { illustrative: true, areas: trail.areas },
      })
    }

    // 6. 3 Seasonal Travel Advisory Guides
    for (const season of GOFA_SEASONAL_GUIDES) {
      const title = `${tField(season.title, locale)} (${tField(season.monthsLabel, locale)})`
      const summary = tField(season.weatherAndTerrainSummary, locale)
      chunks.push({
        id: `seasonal_guide:${season.key}:${locale}`,
        entityType: 'seasonal_guide',
        slug: season.key,
        locale,
        title,
        summary,
        contentText: `${title}. ${summary} Road & 4x4 Advisory: ${tField(season.roadAnd4x4Advisory, locale)}`,
        canonicalPath: `/${locale}/plan/builder#${season.key}`,
        recordType: 'planning_estimate',
        verificationStatus: 'illustrative_only',
        keywords: [season.key, 'season', 'weather', 'ወቅት', 'አየር ሁኔታ'],
        metadata: {
          monthsLabel: tField(season.monthsLabel, locale),
          recommendedDestinationSlugs: season.recommendedDestinationSlugs,
        },
      })
    }

    // 7. 3 Regional Gateway Access Corridors (Arba Minch AMH, Wolaita Sodo, Jinka BCO)
    for (const gw of GOFA_GATEWAY_CORRIDORS) {
      const title = tField(gw.originName, locale)
      const summary = tField(gw.transportModeLabel, locale)
      chunks.push({
        id: `gateway_corridor:${gw.id}:${locale}`,
        entityType: 'gateway_corridor',
        slug: gw.id,
        locale,
        title,
        summary,
        contentText: `${title}: ${summary}. ${tField(gw.logisticsAdvisory, locale)}`,
        canonicalPath: `/${locale}/plan/builder#${gw.id}`,
        recordType: 'planning_estimate',
        verificationStatus: 'illustrative_only',
        keywords: [gw.id, 'gateway', 'transport', 'ትራንስፖርት'],
        metadata: { illustrative: true },
      })
    }

    // 8. 3 Editorial Heritage Stories
    for (const story of GOFA_STORIES) {
      const title = tField(story.title, locale)
      const summary = tField(story.excerpt, locale)
      const bodyText = story.bodyParagraphs
        .map((p) => tField(p, locale))
        .join(' ')
      chunks.push({
        id: `story:${story.slug}:${locale}`,
        entityType: 'story',
        slug: story.slug,
        locale,
        title,
        summary,
        contentText: `${title}. ${summary} "${tField(story.pullQuote, locale)}" ${bodyText}`,
        canonicalPath: `/${locale}/stories/${story.slug}`,
        recordType: 'editorial_verified',
        verificationStatus: 'verified',
        keywords: [
          story.slug,
          story.theme,
          'dunguze',
          'weaving',
          'coffee',
          'honey',
          'bamboo',
          'ዱንጉዜ',
          'ቡና',
          'ማር',
          'ቀርከሃ',
        ],
        metadata: {
          theme: story.theme,
          readingTimeMinutes: story.readingTimeMinutes,
          publishedAt: story.publishedAt,
        },
      })
    }

    // 9. Keep cached cultural notes independent of time-sensitive event schedules.
    for (const ev of GOFA_EVENTS) {
      const title = tField(ev.title, locale)
      const summary = tField(ev.summary, locale)
      const notice = locale === 'am'
        ? 'ቀኑ አልተረጋገጠም። ቀኑንና ቦታውን ከአዘጋጆቹ ያረጋግጡ።'
        : 'Dates unconfirmed. Check dates and venues with the organizers.'
      const woreda = tField(ev.woreda, locale)
      chunks.push({
        id: `event:${ev.slug}:${locale}`,
        entityType: 'event',
        slug: ev.slug,
        locale,
        title,
        summary: `${summary} ${notice}`,
        contentText: `${title} (${woreda}). ${summary} ${notice}`,
        canonicalPath: `/${locale}/events#${ev.slug}`,
        recordType: 'cultural_note',
        verificationStatus: 'schedule_not_provided',
        keywords: [ev.slug, ev.eventType, 'events', 'በዓላት'],
        metadata: {
          eventType: ev.eventType,
          woreda,
        },
      })
    }

    // 10. 6 Practical Visitor Logistics, Etiquette & Packing Guides (Milestone 8 & 9)
    for (const guide of GOFA_PRACTICAL_GUIDES) {
      const title = tField(guide.title, locale)
      const summary = tField(guide.summary, locale)
      const takeaways = guide.keyTakeaways.map((k) => tField(k, locale)).join(' | ')
      const callout = tField(guide.safetyOrEtiquetteCallout, locale)

      chunks.push({
        id: `practical_guide:${guide.slug}:${locale}`,
        entityType: 'practical_guide',
        slug: guide.slug,
        locale,
        title,
        summary,
        contentText: `${title}. ${summary} Key Takeaways: ${takeaways}. Safety & Etiquette: ${callout}`,
        canonicalPath: `/${locale}/plan#${guide.slug}`,
        recordType: 'editorial_verified',
        verificationStatus: 'verified',
        keywords: [guide.slug, guide.topic, 'practical', ...practicalKeywords[guide.topic]],
        metadata: {
          topic: guide.topic,
          readTimeMinutes: guide.readTimeMinutes,
          relatedDestinationSlugs: guide.relatedDestinationSlugs,
        },
      })
    }

    // VisitGofa's own guide pages (gallery, month guide, areas and others),
    // found by their own heading, introduction and what they show.
    for (const page of SITE_PAGES) {
      const { title, summary, sections, shown } = sitePageText(page, locale)
      chunks.push({
        id: `page:${page.slug}:${locale}`,
        entityType: 'page',
        slug: page.slug,
        locale,
        title,
        summary,
        contentText: [title, summary, ...sections, ...shown].join('. '),
        canonicalPath: `/${locale}${page.path}`,
        recordType: 'editorial_verified',
        verificationStatus: 'verified',
        keywords: [page.slug, ...page.keywords(locale), ...shown].map((k) => k.toLowerCase()),
        metadata: { path: page.path },
      })
    }
  }

  cachedCorpus = chunks
  return chunks
}

const BILINGUAL_QUERY_SYNONYMS: Array<{
  triggers: string[]
  expansions: string[]
}> = [
  {
    triggers: ['hotel', 'stay', 'sleep', 'lodge', 'guesthouse', 'accommodation', 'ሆቴል', 'ማረፊያ', 'መኝታ'],
    expansions: ['hotel', 'guesthouse', 'business', 'ሳውላ', 'ቡልቂ', 'sawla', 'bulki'],
  },
  {
    triggers: ['trek', 'hike', 'walk', 'mountain', 'trail', 'gpx', 'የእግር ጉዞ', 'ተራራ', 'ቡልቂ', 'bulki'],
    expansions: ['bulki', 'trekking', 'trail', 'gpx', 'cloud', 'ጭጋጋማ'],
  },
  {
    triggers: ['wildlife', 'safari', 'park', 'hartebeest', 'lion', 'maze', 'ማዜ', 'ቆርኪ', 'ፓርክ'],
    expansions: ['maze', 'hartebeest', 'savanna', 'wildlife', 'ማዜ', 'ቆርኪ'],
  },
  {
    triggers: ['dunguze', 'weaving', 'textile', 'cloth', 'souvenir', 'craft', 'ዱንጉዜ', 'ሸማ', 'ጥበብ'],
    expansions: ['dunguze', 'weaving', 'textile', 'ዱንጉዜ', 'ሸማ'],
  },
  {
    triggers: ['festival', 'gazze', 'maskala', 'meskel', 'event', 'market', 'ጋዜ', 'መስቀል', 'በዓል', 'ገበያ'],
    expansions: ['gazze', 'maskala', 'festival', 'market', 'ጋዜ', 'መስቀል'],
  },
  {
    triggers: ['budget', 'cost', 'price', 'etb', 'usd', 'how much', 'itinerary', 'plan', 'days', 'በጀት', 'ዋጋ', 'ብር', 'ዶላር', 'ቀናት', 'እቅድ'],
    expansions: ['itinerary', 'budget', 'plan', 'day', 'መርሐ-ግብር', 'በጀት'],
  },
  {
    triggers: ['airport', 'flight', 'arba minch', 'sodo', 'jinka', 'transport', '4x4', 'አውሮፕላን', 'አርባ ምንጭ', 'ሶዶ', 'ጂንካ', 'ትራንስፖርት'],
    expansions: ['arba minch', 'amh', 'sodo', 'jinka', 'gateway', 'transport_4x4', 'አርባ ምንጭ'],
  },
  {
    triggers: ['accredited', 'bureau', 'scout', 'ranger', 'register', 'book a guide', 'መምሪያ', 'ስካውት', 'እውቅና', 'ምዝገባ'],
    expansions: ['tourism-bureau-registration-and-safety', 'highland-altitude-and-health-preparation', 'bureau', 'accredited', 'scout', 'መምሪያ', 'ስካውት', 'እውቅና'],
  },
]

function tokenizeSearchQuery(query: string) {
  const cleaned = sanitizeAssistantInput(query).toLowerCase()
  const rawTokens = cleaned
    .split(/[\s,.;:!?()[\]{}"'“”‘’/\\|-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)

  const stopWords = new Set([
    'the',
    'and',
    'for',
    'with',
    'from',
    'how',
    'what',
    'where',
    'when',
    'which',
    'can',
    'tell',
    'about',
    'visit',
    'gofa',
    'zone',
  ])

  const filtered = rawTokens.filter((t) => !stopWords.has(t))
  const literal = new Set(filtered.length > 0 ? filtered : rawTokens)
  const tokenSet = new Set(literal)

  for (const group of BILINGUAL_QUERY_SYNONYMS) {
    // ቴሌብር names a payment service. Only a separate ብር should expand to budgets.
    if (group.triggers.some(tr =>
      tr === 'ብር' ? cleaned.replaceAll('ቴሌብር', '').includes(tr) : cleaned.includes(tr),
    )) {
      for (const exp of group.expansions) {
        tokenSet.add(exp)
      }
    }
  }

  return { literal: Array.from(literal), expanded: Array.from(tokenSet) }
}

/**
 * Searches the bilingual Gofa Zone knowledge corpus with deterministic lexical + synonym scoring.
 */
export function searchGofaKnowledge(params: {
  query: string
  locale: AppLocale
  entityType?: KnowledgeEntityType | 'all'
  limit?: number
}): KnowledgeSearchResult[] {
  const { query, locale, entityType = 'all', limit = 10 } = params
  const corpus = buildGofaKnowledgeCorpus().filter(
    (c) =>
      c.locale === locale &&
      (entityType === 'all' || c.entityType === entityType),
  )

  const cleanedQuery = sanitizeAssistantInput(query).toLowerCase()

  if (!cleanedQuery) {
    return corpus.slice(0, limit).map((chunk, idx) => ({
      chunk,
      score: Number((1 - idx * 0.02).toFixed(3)),
      matchedTerms: [],
    }))
  }

  const listings = entityType === 'all' || entityType === 'business'
    ? searchDirectoryListings(cleanedQuery, corpus)
    : undefined
  const notes = entityType === 'all' || entityType === 'event'
    ? searchCulturalNotes(cleanedQuery, corpus)
    : undefined
  const planner = entityType === 'all' || entityType === 'seasonal_guide' || entityType === 'gateway_corridor'
    ? plannerSources(cleanedQuery, corpus, true)
    : undefined
  // Honor an exact source title before inferring a topic from its words.
  // For example, the Sawla town guide also mentions the market in its title.
  const exact = corpus.filter(c => c.title.toLowerCase() === cleanedQuery)
  const matches = exact.length ? exact : listings ?? notes ?? planner
  const { literal, expanded } = tokenizeSearchQuery(cleanedQuery)
  const scored: KnowledgeSearchResult[] = []

  for (const chunk of matches ?? corpus) {
    // Broad synonyms like "day" and "market" can match unrelated listings and events.
    const tokens = chunk.entityType === 'business' || chunk.entityType === 'event' ? literal : expanded
    const titleLower = chunk.title.toLowerCase()
    const summaryLower = chunk.summary.toLowerCase()
    const contentLower = chunk.contentText.toLowerCase()
    const keywordJoined = chunk.keywords.join(' ').toLowerCase()

    let score = 0
    const matchedTerms: string[] = []

    if (titleLower.includes(cleanedQuery)) {
      score += 12
      matchedTerms.push(cleanedQuery)
    } else if (chunk.entityType === 'page' && chunk.keywords.includes(cleanedQuery)) {
      // A guide page named by its own topic, such as "when to go" or "photos".
      score += 12
      matchedTerms.push(cleanedQuery)
    } else if (contentLower.includes(cleanedQuery)) {
      score += 6
      matchedTerms.push(cleanedQuery)
    }

    for (const token of tokens) {
      let tokenMatched = false
      if (titleLower.includes(token)) {
        score += 5
        tokenMatched = true
      }
      if (keywordJoined.includes(token)) {
        score += 4
        tokenMatched = true
      }
      if (summaryLower.includes(token)) {
        score += 3
        tokenMatched = true
      }
      if (contentLower.includes(token)) {
        score += 1.5
        tokenMatched = true
      }
      if (tokenMatched && !matchedTerms.includes(token)) {
        matchedTerms.push(token)
      }
    }

    // A structured category match can have a different spelling in the source.
    if (score > 0 || matches) {
      scored.push({
        chunk,
        score: Number(score.toFixed(2)),
        matchedTerms,
      })
    }
  }

  scored.sort((a, b) => b.score - a.score)

  return scored.slice(0, limit)
}

export function searchDisclosure(chunk: GofaKnowledgeChunk): string | undefined {
  if (chunk.entityType === 'trail') return tField(TRAIL_CAUTION, chunk.locale)
  if (chunk.entityType === 'seasonal_guide' || chunk.entityType === 'gateway_corridor') {
    return tField(PLANNER_CAUTIONS[chunk.entityType], chunk.locale)
  }
  if (chunk.recordType === 'sample_test_record') {
    return chunk.locale === 'am'
      ? 'ዋጋ፣ የእውቂያ መረጃ ወይም ክፍት ቦታ አልተረጋገጠም።'
      : 'Prices, contact details and availability are unverified.'
  }
  if (chunk.entityType === 'itinerary' && chunk.recordType === 'planning_estimate') {
    return chunk.locale === 'am'
      ? 'የጉዞ ወጪው ለዕቅድ የተዘጋጀ ግምት ነው። ወቅታዊ ዋጋ አያመለክትም።'
      : 'The trip budget is an estimate. Check current prices locally.'
  }
}
