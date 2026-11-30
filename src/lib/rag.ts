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
  ILLUSTRATIVE_FX_CONVERSION_CONFIG,
  calculateGofaTripBudget,
  type TripBudgetEstimatorBreakdown,
} from '@/data/gofa-itineraries'
import { GOFA_TRAIL_CORRIDORS } from '@/data/gofa-trails'
import { GOFA_EVENTS, GOFA_STORIES } from '@/data/gofa-stories-events'
import { GOFA_PRACTICAL_GUIDES } from '@/data/gofa-practical'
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

export type KnowledgeProvenanceType =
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

export interface GroundedCitation {
  id: string
  entityType: KnowledgeEntityType
  slug: string
  title: string
  canonicalPath: string
  recordType: KnowledgeProvenanceType
  verificationStatus: string
  provenanceBadge: string
}

export interface GroundedAssistantResponse {
  locale: AppLocale
  query: string
  answer: string
  citations: GroundedCitation[]
  budgetEstimate?: TripBudgetEstimatorBreakdown
  disclosures: {
    sampleRecordsReferenced: boolean
    sampleRecordsNotice?: string
    estimatesReferenced: boolean
    fxDisclosureNotice?: string
    antiFabricationPolicy: string
  }
  pgvectorHybridSqlTemplate: string
}

export interface AssistantStarterPrompt {
  id: string
  category: 'itinerary' | 'trekking' | 'culture' | 'budget' | 'wildlife' | 'directory'
  prompt: {
    en: string
    am: string
  }
}

export const GOFA_ASSISTANT_STARTER_PROMPTS: AssistantStarterPrompt[] = [
  {
    id: 'prompt-4day-itinerary-budget',
    category: 'itinerary',
    prompt: {
      en: 'What is the best 4-day Gofa Zone itinerary from Sawla to Bulki and Oyda, and how much should 2 mid-range travelers budget in ETB and USD?',
      am: 'ከሳውላ ተነስቶ ቡልቂን እና ኦይዳን ለመጎብኘት የ4 ቀናት ምርጥ የጉዞ መርሐ-ግብር ምንድን ነው? ለ2 ሰዎች በብር (ETB) እና በዶላር (USD) ምን ያህል በጀት ያስፈልጋል?',
    },
  },
  {
    id: 'prompt-bulki-cloud-forest-trek',
    category: 'trekking',
    prompt: {
      en: 'Tell me about the Sawla to Bulki Cloud Forest Ridge trek, elevation gain, and downloadable GPX corridors.',
      am: 'ከሳውላ ወደ ቡልቂ ጭጋጋማ ደን ስለሚወስደው የእግር ጉዞ መስመር፣ ከፍታ እና የGPX መስመሮች ይንገሩኝ።',
    },
  },
  {
    id: 'prompt-gazze-maskala-dunguze',
    category: 'culture',
    prompt: {
      en: 'When is the Gazze Maskala festival celebrated in Gofa Zone and where can visitors see traditional Dunguze weaving?',
      am: 'በጎፋ ዞን የጋዜ መስቀል በዓል መቼ ይከበራል? የዱንጉዜ ባህላዊ የሸማ ጥበብንስ የት መመልከት ይቻላል?',
    },
  },
  {
    id: 'prompt-maze-wildlife-corridor',
    category: 'wildlife',
    prompt: {
      en: 'How do I visit the Maze National Park Swayne’s Hartebeest savanna corridor from Sawla?',
      am: 'ከሳውላ ተነስቼ የማዜ ብሔራዊ ፓርክ የቆርኪ (Swayne’s Hartebeest) መጠለያን እንዴት መጎብኘት እችላለሁ?',
    },
  },
  {
    id: 'prompt-seasonal-gateway-access',
    category: 'budget',
    prompt: {
      en: 'What is the best season to visit Gofa Zone and how do I travel overland from Arba Minch Airport (AMH) or Wolaita Sodo to Sawla?',
      am: 'ጎፋ ዞንን ለመጎብኘት ምቹው ወቅት የትኛው ነው? ከአርባ ምንጭ አውሮፕላን ማረፊያ (AMH) ወይም ከወላይታ ሶዶ ወደ ሳውላ እንዴት ይኬዳል?',
    },
  },
  {
    id: 'prompt-directory-hotels-guides',
    category: 'directory',
    prompt: {
      en: 'Which hotels, guesthouses, 4x4 operators, and local guides are listed in the Gofa Zone directory?',
      am: 'በጎፋ ዞን የአገልግሎት ማውጫ ውስጥ የተካተቱ ሆቴሎች፣ እንግዳ ማረፊያዎች፣ የ4x4 ትራንስፖርት እና አስጎብኚዎች እነማን ናቸው?',
    },
  },
]

/**
 * Returns the production PostgreSQL 16 + pgvector + pg_trgm Hybrid Reciprocal Rank Fusion (RRF)
 * SQL query template for bilingual English/Amharic semantic + lexical retrieval.
 */
export function buildPgVectorHybridSearchSql(): string {
  return `
WITH vector_rank AS (
  SELECT
    id,
    1 - (embedding <=> $1::vector) AS cosine_similarity,
    ROW_NUMBER() OVER (ORDER BY embedding <=> $1::vector ASC) AS v_rank
  FROM gofa_knowledge_chunks
  WHERE locale = $3
    AND ($4::text = 'all' OR entity_type = $4::text)
  ORDER BY embedding <=> $1::vector ASC
  LIMIT 25
),
lexical_rank AS (
  SELECT
    id,
    word_similarity($2::text, title || ' ' || summary || ' ' || content_text) AS trgm_score,
    ROW_NUMBER() OVER (
      ORDER BY word_similarity($2::text, title || ' ' || summary || ' ' || content_text) DESC
    ) AS l_rank
  FROM gofa_knowledge_chunks
  WHERE locale = $3
    AND ($4::text = 'all' OR entity_type = $4::text)
    AND (
      (title || ' ' || summary || ' ' || content_text) ILIKE '%' || $2::text || '%'
      OR word_similarity($2::text, title || ' ' || summary || ' ' || content_text) > 0.12
    )
  LIMIT 25
)
SELECT
  c.id,
  c.entity_type,
  c.slug,
  c.locale,
  c.title,
  c.summary,
  c.canonical_path,
  c.record_type,
  c.verification_status,
  c.metadata,
  COALESCE(1.0 / (60 + v.v_rank), 0.0) + COALESCE(1.0 / (60 + l.l_rank), 0.0) AS rrf_score
FROM gofa_knowledge_chunks c
LEFT JOIN vector_rank v ON v.id = c.id
LEFT JOIN lexical_rank l ON l.id = c.id
WHERE v.id IS NOT NULL OR l.id IS NOT NULL
ORDER BY rrf_score DESC
LIMIT $5;
  `.trim()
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

const PROMPT_INJECTION_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /ignore\s+(all\s+)?(previous|prior|system)\s+(instructions|prompts|rules)/i,
    reason: 'Prompt override coercion detected.',
  },
  {
    pattern: /(reveal|print|dump|show)\s+(your\s+)?(system\s+prompt|secret|api[_\s-]?key|database[_\s-]?url|env)/i,
    reason: 'System prompt or secret exfiltration attempt detected.',
  },
  {
    pattern: /(invent|fabricate|make\s+up|fake)\s+(a\s+)?(real\s+)?(phone\s+number|street\s+address|review|rating)/i,
    reason: 'Request to fabricate unverified contact or rating data violates Master Prompt Section 10.',
  },
  {
    pattern: /<\s*script\b|javascript:|on(error|load)\s*=/i,
    reason: 'Executable script payload detected.',
  },
]

/**
 * Evaluates a user chat query for prompt-injection, secret-exfiltration, or data-fabrication coercion.
 */
export function detectPromptInjection(rawQuery: string): {
  blocked: boolean
  reason?: string
} {
  for (const rule of PROMPT_INJECTION_PATTERNS) {
    if (rule.pattern.test(rawQuery)) {
      return { blocked: true, reason: rule.reason }
    }
  }
  return { blocked: false }
}

// Sliding-window IP rate limiter for POST /api/chat (12 requests per 10 minutes per IP)
const CHAT_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const CHAT_RATE_LIMIT_MAX_REQUESTS = 12
const chatRateLimitStore = new Map<string, number[]>()

export function checkChatRateLimit(
  clientKey: string,
  nowMs: number = Date.now(),
): {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
} {
  const key = clientKey.trim() || 'anonymous'
  const windowStart = nowMs - CHAT_RATE_LIMIT_WINDOW_MS
  const existing = (chatRateLimitStore.get(key) || []).filter(
    (ts) => ts > windowStart,
  )

  if (existing.length >= CHAT_RATE_LIMIT_MAX_REQUESTS) {
    const oldest = existing[0]
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + CHAT_RATE_LIMIT_WINDOW_MS - nowMs) / 1000),
    )
    chatRateLimitStore.set(key, existing)
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    }
  }

  existing.push(nowMs)
  chatRateLimitStore.set(key, existing)
  return {
    allowed: true,
    remaining: CHAT_RATE_LIMIT_MAX_REQUESTS - existing.length,
    retryAfterSeconds: 0,
  }
}

export function resetChatRateLimiter(): void {
  chatRateLimitStore.clear()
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
    // 1. 8 Destinations
    for (const dest of GOFA_DESTINATIONS) {
      const title = tField(dest.title, locale)
      const summary = tField(dest.summary, locale)
      const woreda = tField(dest.woreda, locale)
      const highlights = dest.highlights.map((h) => tField(h, locale)).join(' | ')
      const activities = dest.activities.map((a) => tField(a, locale)).join(' | ')
      const tips = dest.practicalTips.map((p) => tField(p, locale)).join(' | ')
      const bestSeason = tField(dest.bestSeason, locale)

      chunks.push({
        id: `destination:${dest.slug}:${locale}`,
        entityType: 'destination',
        slug: dest.slug,
        locale,
        title,
        summary,
        contentText: `${title} (${woreda}, ${dest.elevationMeters}m elevation, ${dest.distanceFromSawlaKm} km from Sawla). ${summary} Highlights: ${highlights}. Activities: ${activities}. Best Season: ${bestSeason}. Tips: ${tips}`,
        canonicalPath: `/${locale}/destinations/${dest.slug}`,
        recordType: 'editorial_verified',
        verificationStatus: 'verified',
        keywords: [
          dest.slug,
          dest.category,
          title.toLowerCase(),
          woreda.toLowerCase(),
          `${dest.elevationMeters}m`,
        ],
        metadata: {
          category: dest.category,
          woreda,
          elevationMeters: dest.elevationMeters,
          distanceFromSawlaKm: dest.distanceFromSawlaKm,
          lat: dest.coordinates.lat,
          lng: dest.coordinates.lng,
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
        canonicalPath: `/${locale}/categories/${cat.slug}`,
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
            `Day ${st.dayNumber}: ${tField(st.stageTitle, locale)} (${tField(st.overnightBase, locale)}, ${st.stageDistanceKm} km [${st.distanceProvenance}], ${st.targetElevationMeters}m)`,
        )
        .join(' ; ')

      chunks.push({
        id: `itinerary:${itin.slug}:${locale}`,
        entityType: 'itinerary',
        slug: itin.slug,
        locale,
        title,
        summary,
        contentText: `${title} (${itin.durationDays} days, ${itin.totalEstimatedDistanceKm} km, ${tField(itin.elevationRangeLabel, locale)}). ${summary} Stages: ${stagesText}. Illustrative non-binding mid-range estimate: ETB ${itin.illustrativeDefaultBudget.estimatedPerPersonEtb.toLocaleString()} (≈ USD $${itin.illustrativeDefaultBudget.estimatedPerPersonUsd}) per person at 1 USD = ${itin.illustrativeDefaultBudget.illustrativeExchangeRateEtbPerUsd} ETB (configured ${itin.illustrativeDefaultBudget.exchangeRateConfigDate}).`,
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
          totalEstimatedDistanceKm: itin.totalEstimatedDistanceKm,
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
          'hotel',
          'guesthouse',
          'guide',
          '4x4',
          'dunguze',
          'coffee',
          'directory',
          'ሆቴል',
          'ማረፊያ',
          'አስጎብኚ',
        ],
        metadata: {
          businessType: biz.businessType,
          town,
          woreda,
          priceBand: biz.priceBand,
          recordType: biz.recordType,
          verificationStatus: biz.verificationStatus,
        },
      })
    }

    // 5. 4 GPX Trekking & 4x4 Trail Corridors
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
        contentText: `${title} (${trail.distanceKm} km, +${trail.ascentMeters}m ascent, ${trail.minElevationMeters}m–${trail.maxElevationMeters}m, ${tField(trail.durationLabel, locale)}). ${summary} Downloadable GPX 1.1 track with ${trail.waypoints.length} verified GPS waypoints.`,
        canonicalPath: `/${locale}/map`,
        recordType: 'editorial_verified',
        verificationStatus: 'corridor_measured',
        keywords: [
          trail.slug,
          trail.mode,
          'gpx',
          'trail',
          'trek',
          'corridor',
          'map',
          'የእግር ጉዞ',
          'ካርታ',
        ],
        metadata: {
          distanceKm: trail.distanceKm,
          ascentMeters: trail.ascentMeters,
          minElevationMeters: trail.minElevationMeters,
          maxElevationMeters: trail.maxElevationMeters,
          gpxEndpoint: `/api/trails/${trail.slug}/gpx`,
        },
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
        canonicalPath: `/${locale}/plan`,
        recordType: 'planning_estimate',
        verificationStatus: 'verified',
        keywords: [
          season.key,
          'season',
          'weather',
          'rain',
          'dry',
          'october',
          'february',
          'ወቅት',
          'አየር ሁኔታ',
          'በጋ',
        ],
        metadata: {
          monthsLabel: tField(season.monthsLabel, locale),
          recommendedDestinationSlugs: season.recommendedDestinationSlugs,
        },
      })
    }

    // 7. 3 Regional Gateway Access Corridors (Arba Minch AMH, Wolaita Sodo, Jinka BCO)
    for (const gw of GOFA_GATEWAY_CORRIDORS) {
      const title = tField(gw.originName, locale)
      const summary = `${tField(gw.transportModeLabel, locale)} — ≈${gw.estimatedDistanceKm} km (${tField(gw.estimatedTravelWindow, locale)})`
      chunks.push({
        id: `gateway_corridor:${gw.id}:${locale}`,
        entityType: 'gateway_corridor',
        slug: gw.id,
        locale,
        title,
        summary,
        contentText: `${title}: ${summary}. ${tField(gw.logisticsAdvisory, locale)}`,
        canonicalPath: `/${locale}/plan`,
        recordType: 'planning_estimate',
        verificationStatus: gw.distanceProvenance,
        keywords: [
          gw.id,
          'airport',
          'arba minch',
          'amh',
          'wolaita sodo',
          'jinka',
          'bco',
          'flight',
          'gateway',
          'አርባ ምንጭ',
          'ሶዶ',
          'ጂንካ',
          'አውሮፕላን',
        ],
        metadata: {
          estimatedDistanceKm: gw.estimatedDistanceKm,
          distanceProvenance: gw.distanceProvenance,
        },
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

    // 9. 3 Cultural Festivals & Weekly Highland Markets
    for (const ev of GOFA_EVENTS) {
      const title = tField(ev.title, locale)
      const summary = tField(ev.summary, locale)
      const venue = tField(ev.venueName, locale)
      const woreda = tField(ev.woreda, locale)
      chunks.push({
        id: `event:${ev.slug}:${locale}`,
        entityType: 'event',
        slug: ev.slug,
        locale,
        title,
        summary,
        contentText: `${title} (${venue}, ${woreda}, ${tField(ev.seasonWindow, locale)}). ${summary} Visitor Guidance: ${tField(ev.visitorGuidance, locale)}`,
        canonicalPath: `/${locale}/events`,
        recordType: 'editorial_verified',
        verificationStatus: 'verified',
        keywords: [
          ev.slug,
          ev.eventType,
          'gazze',
          'maskala',
          'festival',
          'market',
          'harvest',
          'ጋዜ',
          'መስቀል',
          'በዓል',
          'ገበያ',
        ],
        metadata: {
          eventType: ev.eventType,
          startDate: ev.startDate,
          endDate: ev.endDate,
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
        canonicalPath: `/${locale}/practical`,
        recordType: 'editorial_verified',
        verificationStatus: 'verified',
        keywords: [
          guide.slug,
          guide.topic,
          'practical',
          'etiquette',
          'photography',
          'consent',
          'atm',
          'telebirr',
          'cash',
          'packing',
          'safety',
          'drone',
          'scout',
          'ranger',
          'accredited',
          'bureau',
          'unconfirmed',
          'booking',
          'ስነ-ምግባር',
          'ፎቶግራፍ',
          'ፈቃድ',
          'ድሮን',
          'ቴሌብር',
          'ባንክ',
          'ደህንነት',
          'ቁሳቁሶች',
          'አልባሳት',
          'ከፍታ',
          'ስካውት',
          'መምሪያ',
          'እውቅና',
        ],
        metadata: {
          topic: guide.topic,
          readTimeMinutes: guide.readTimeMinutes,
          relatedDestinationSlugs: guide.relatedDestinationSlugs,
        },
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
    expansions: ['bulki', 'trekking', 'trail', 'gpx', '2540m', 'cloud', 'ጭጋጋማ'],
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
    triggers: ['etiquette', 'photo', 'camera', 'drone', 'atm', 'cash', 'telebirr', 'pack', 'safety', 'ፎቶ', 'ፈቃድ', 'ድሮን', 'ባንክ', 'ቴሌብር', 'ስነ-ምግባር', 'ደህንነት', 'ቁሳቁሶች', 'አልባሳት'],
    expansions: ['practical', 'etiquette', 'photography', 'consent', 'drone', 'telebirr', 'packing', 'safety', 'ስነ-ምግባር', 'ቁሳቁሶች'],
  },
  {
    triggers: ['accredited', 'bureau', 'scout', 'ranger', 'register', 'book a guide', 'መምሪያ', 'ስካውት', 'እውቅና', 'ምዝገባ'],
    expansions: ['tourism-bureau-registration-and-safety', 'highland-altitude-and-health-preparation', 'bureau', 'accredited', 'scout', 'መምሪያ', 'ስካውት', 'እውቅና'],
  },
]

function tokenizeSearchQuery(query: string): string[] {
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
  const tokenSet = new Set(filtered.length > 0 ? filtered : rawTokens)

  for (const group of BILINGUAL_QUERY_SYNONYMS) {
    if (group.triggers.some((tr) => cleaned.includes(tr))) {
      for (const exp of group.expansions) {
        tokenSet.add(exp)
      }
    }
  }

  return Array.from(tokenSet)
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

  const tokens = tokenizeSearchQuery(cleanedQuery)
  const scored: KnowledgeSearchResult[] = []

  for (const chunk of corpus) {
    const titleLower = chunk.title.toLowerCase()
    const summaryLower = chunk.summary.toLowerCase()
    const contentLower = chunk.contentText.toLowerCase()
    const keywordJoined = chunk.keywords.join(' ').toLowerCase()

    let score = 0
    const matchedTerms: string[] = []

    if (titleLower.includes(cleanedQuery)) {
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

    if (score > 0) {
      scored.push({
        chunk,
        score: Number(score.toFixed(2)),
        matchedTerms,
      })
    }
  }

  scored.sort((a, b) => b.score - a.score)

  if (scored.length === 0) {
    const fallback = corpus.filter(
      (c) => c.entityType === 'itinerary' || c.entityType === 'destination',
    )
    return fallback.slice(0, Math.min(limit, 5)).map((chunk) => ({
      chunk,
      score: 1.0,
      matchedTerms: [],
    }))
  }

  return scored.slice(0, limit)
}

function getProvenanceBadge(
  recordType: KnowledgeProvenanceType,
  locale: AppLocale,
): string {
  if (recordType === 'sample_test_record') {
    return locale === 'am'
      ? 'የሙከራ መዝገብ (Sample / Test Record)'
      : 'Sample / Test Record (Pending Bureau Verification)'
  }
  if (recordType === 'planning_estimate') {
    return locale === 'am'
      ? 'የእቅድ ግምት (Planning Estimate Only)'
      : 'Planning Estimate Only (Non-Binding)'
  }
  return locale === 'am'
    ? 'የተረጋገጠ የቅርስ እና የመዳረሻ መረጃ'
    : 'Verified Gofa Zone Editorial Source'
}

/**
 * Generates a grounded, citation-backed bilingual travel advisory response from the
 * verified Gofa Zone knowledge corpus without fabricating unverified facts.
 */
export function generateGroundedTravelResponse(params: {
  message: string
  locale: AppLocale
  partySize?: number
  durationDays?: number
  comfortTier?: 'budget' | 'midrange' | 'premium'
}): GroundedAssistantResponse {
  const {
    message,
    locale,
    partySize = 2,
    durationDays,
    comfortTier = 'midrange',
  } = params

  const cleanedMessage = sanitizeAssistantInput(message)
  const searchResults = searchGofaKnowledge({
    query: cleanedMessage,
    locale,
    limit: 5,
  })

  const topChunks = searchResults.map((r) => r.chunk)

  const lowerMsg = cleanedMessage.toLowerCase()
  const mentionsBudgetOrItinerary =
    Boolean(durationDays) ||
    /budget|cost|price|etb|usd|itinerary|days|plan|በጀት|ዋጋ|ብር|ዶላር|ቀናት|መርሐ-ግብር|እቅድ/.test(
      lowerMsg,
    ) ||
    topChunks.some((c) => c.entityType === 'itinerary')

  let inferredDays = durationDays || 4
  if (!durationDays) {
    if (/\b2[-\s]?day|two[-\s]?day|2\s*ቀ/.test(lowerMsg)) inferredDays = 2
    else if (/\b7[-\s]?day|seven[-\s]?day|7\s*ቀ/.test(lowerMsg)) inferredDays = 7
    else if (/\b4[-\s]?day|four[-\s]?day|4\s*ቀ/.test(lowerMsg)) inferredDays = 4
  }

  const budgetEstimate = mentionsBudgetOrItinerary
    ? calculateGofaTripBudget({
        durationDays: inferredDays,
        partySize,
        comfortTier,
        transportMode: 'mixed_4x4_and_trek',
        includeLocalGuide: true,
      })
    : undefined

  const citations: GroundedCitation[] = topChunks.map((chunk) => ({
    id: chunk.id,
    entityType: chunk.entityType,
    slug: chunk.slug,
    title: chunk.title,
    canonicalPath: chunk.canonicalPath,
    recordType: chunk.recordType,
    verificationStatus: chunk.verificationStatus,
    provenanceBadge: getProvenanceBadge(chunk.recordType, locale),
  }))

  const sampleRecordsReferenced = topChunks.some(
    (c) => c.recordType === 'sample_test_record',
  )
  const estimatesReferenced =
    Boolean(budgetEstimate) ||
    topChunks.some((c) => c.recordType === 'planning_estimate')

  const bulletLines = topChunks.map((chunk) => {
    const badge = getProvenanceBadge(chunk.recordType, locale)
    return `• ${chunk.title} [${badge}] (${chunk.canonicalPath}): ${chunk.summary}`
  })

  let answer = ''
  if (locale === 'am') {
    const intro = `ከጎፋ ዞን የተረጋገጡ የመዳረሻ፣ የጉዞ መርሐ-ግብር እና የአገልግሎት ማውጫ መረጃዎች የተውጣጣ ምላሽ፦`
    const budgetBlock = budgetEstimate
      ? `\n\nየ${budgetEstimate.inputs.durationDays} ቀናት የበጀት ግምት (ለ${budgetEstimate.inputs.partySize} እንግዶች፣ ${comfortTier} ደረጃ)፦\n• ለአንድ ሰው የተገመተ ወጪ፦ ETB ${budgetEstimate.perPersonEtb.toLocaleString()} (≈ USD $${budgetEstimate.perPersonUsd})\n• የቡድኑ ጠቅላላ ግምት፦ ETB ${budgetEstimate.totalGroupEtb.toLocaleString()} (≈ USD $${budgetEstimate.totalGroupUsd})\n• ማሳሰቢያ፦ ${ILLUSTRATIVE_FX_CONVERSION_CONFIG.disclosure.am}`
      : ''
    const sampleBlock = sampleRecordsReferenced
      ? `\n\nየመረጃ ትክክለኛነት ማሳሰቢያ፦ በአገልግሎት ማውጫው ውስጥ "የሙከራ መዝገብ (Sample / Test Record)" ተብለው የተመዘገቡ ተቋማት በጎፋ ዞን ቱሪዝም ቢሮ ማረጋገጫ በመጠባበቅ ላይ ያሉ ሲሆኑ፣ ያልተረጋገጡ ስልክ ቁጥሮች ወይም አድራሻዎች አይፈጠሩም።`
      : ''

    answer = `${intro}\n\n${bulletLines.join('\n')}${budgetBlock}${sampleBlock}`
  } else {
    const intro = `Grounded Gofa Zone travel guidance based on verified portal sources:`
    const budgetBlock = budgetEstimate
      ? `\n\nIllustrative ${budgetEstimate.inputs.durationDays}-Day Budget Estimate (${budgetEstimate.inputs.partySize} guests, ${comfortTier} tier):\n• Estimated Per Person: ETB ${budgetEstimate.perPersonEtb.toLocaleString()} (≈ USD $${budgetEstimate.perPersonUsd})\n• Estimated Group Total: ETB ${budgetEstimate.totalGroupEtb.toLocaleString()} (≈ USD $${budgetEstimate.totalGroupUsd})\n• Disclosure: ${ILLUSTRATIVE_FX_CONVERSION_CONFIG.disclosure.en}`
      : ''
    const sampleBlock = sampleRecordsReferenced
      ? `\n\nData Integrity Notice: Directory listings tagged "Sample / Test Record" are development records awaiting Gofa Zone Tourism Bureau verification; unverified phone numbers, street addresses, and ratings are never fabricated.`
      : ''

    answer = `${intro}\n\n${bulletLines.join('\n')}${budgetBlock}${sampleBlock}`
  }

  return {
    locale,
    query: cleanedMessage,
    answer,
    citations,
    budgetEstimate,
    disclosures: {
      sampleRecordsReferenced,
      sampleRecordsNotice: sampleRecordsReferenced
        ? locale === 'am'
          ? 'የተጠቀሱት የንግድ ማውጫ ዝርዝሮች የሙከራ መዝገቦች (sample_test_record) ናቸው፤ ያልተረጋገጡ ስልክ ቁጥሮች ወይም አድራሻዎች አይፈጠሩም።'
          : 'Referenced business directory listings are tagged sample_test_record; unverified phone numbers, street addresses, or ratings are never fabricated.'
        : undefined,
      estimatesReferenced,
      fxDisclosureNotice: estimatesReferenced
        ? ILLUSTRATIVE_FX_CONVERSION_CONFIG.disclosure[locale]
        : undefined,
      antiFabricationPolicy:
        'VisitGofa.com AI Assistant answers strictly from verified repository sources and never fabricates business phone numbers, street addresses, opening hours, ratings, or binding price quotes.',
    },
    pgvectorHybridSqlTemplate: buildPgVectorHybridSearchSql(),
  }
}
