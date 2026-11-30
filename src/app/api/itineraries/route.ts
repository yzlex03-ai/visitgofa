import { NextRequest, NextResponse } from 'next/server'
import {
  GOFA_CURATED_ITINERARIES,
  GOFA_GATEWAY_CORRIDORS,
  GOFA_SEASONAL_GUIDES,
  ILLUSTRATIVE_FX_CONVERSION_CONFIG,
  calculateGofaTripBudget,
  type ItineraryDurationCategory,
  type ItineraryTransportMode,
  type ItineraryTravelStyle,
  type SeasonalWindowKey,
} from '@/data/gofa-itineraries'

const VALID_DURATION_CATEGORIES = new Set<ItineraryDurationCategory | 'all'>([
  'all',
  'two_day',
  'four_day',
  'seven_day',
  'custom',
])

const VALID_STYLES = new Set<ItineraryTravelStyle | 'all'>([
  'all',
  'cultural_heritage',
  'highland_trekking',
  'overland_4x4_wildlife',
  'agro_culinary',
])

const VALID_SEASONS = new Set<SeasonalWindowKey | 'all'>([
  'all',
  'dry_highland_peak',
  'green_harvest_shoulder',
  'heavy_rains_caution',
])

const VALID_COMFORT_TIERS = new Set<'budget' | 'midrange' | 'premium'>([
  'budget',
  'midrange',
  'premium',
])

const VALID_TRANSPORT_MODES = new Set<ItineraryTransportMode>([
  'mixed_4x4_and_trek',
  'dedicated_4x4',
  'regional_and_walk',
])

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const durationCategory = (searchParams.get('durationCategory') ?? 'all') as
    | ItineraryDurationCategory
    | 'all'
  const durationDaysParam = searchParams.get('durationDays')
  const travelStyle = (searchParams.get('style') ?? 'all') as
    | ItineraryTravelStyle
    | 'all'
  const season = (searchParams.get('season') ?? 'all') as
    | SeasonalWindowKey
    | 'all'
  const destinationSlug = (searchParams.get('destination') ?? '').trim()

  if (!VALID_DURATION_CATEGORIES.has(durationCategory)) {
    return NextResponse.json(
      { error: 'Invalid durationCategory filter.' },
      { status: 400 },
    )
  }

  if (!VALID_STYLES.has(travelStyle)) {
    return NextResponse.json(
      { error: 'Invalid travel style filter.' },
      { status: 400 },
    )
  }

  if (!VALID_SEASONS.has(season)) {
    return NextResponse.json(
      { error: 'Invalid season filter.' },
      { status: 400 },
    )
  }

  let itineraries = [...GOFA_CURATED_ITINERARIES]

  if (durationCategory !== 'all') {
    itineraries = itineraries.filter(
      (it) => it.durationCategory === durationCategory,
    )
  }

  if (durationDaysParam !== null) {
    const days = Number(durationDaysParam)
    if (Number.isNaN(days) || days < 1 || days > 21) {
      return NextResponse.json(
        { error: 'Invalid durationDays parameter (must be between 1 and 21).' },
        { status: 400 },
      )
    }
    itineraries = itineraries.filter((it) => it.durationDays === days)
  }

  if (travelStyle !== 'all') {
    itineraries = itineraries.filter((it) => it.travelStyle === travelStyle)
  }

  if (season !== 'all') {
    itineraries = itineraries.filter((it) =>
      it.recommendedSeasons.includes(season),
    )
  }

  if (destinationSlug) {
    itineraries = itineraries.filter((it) =>
      it.destinationSlugs.includes(destinationSlug),
    )
  }

  // Optional custom budget estimate calculation when partySize or budgetDays is queried
  const budgetDays = Number(
    searchParams.get('budgetDays') ?? itineraries[0]?.durationDays ?? 4,
  )
  const partySize = Number(searchParams.get('partySize') ?? '2')
  const rawComfort = (searchParams.get('comfortTier') ?? 'midrange') as
    | 'budget'
    | 'midrange'
    | 'premium'
  const rawTransport = (searchParams.get('transportMode') ??
    'mixed_4x4_and_trek') as ItineraryTransportMode
  const includeLocalGuide = searchParams.get('includeLocalGuide') !== 'false'

  const comfortTier = VALID_COMFORT_TIERS.has(rawComfort)
    ? rawComfort
    : 'midrange'
  const transportMode = VALID_TRANSPORT_MODES.has(rawTransport)
    ? rawTransport
    : 'mixed_4x4_and_trek'

  const budgetEstimate = calculateGofaTripBudget({
    durationDays: Number.isNaN(budgetDays) ? 4 : budgetDays,
    partySize: Number.isNaN(partySize) ? 2 : partySize,
    comfortTier,
    transportMode,
    includeLocalGuide,
  })

  return NextResponse.json({
    count: itineraries.length,
    filters: {
      durationCategory,
      durationDays: durationDaysParam ? Number(durationDaysParam) : null,
      style: travelStyle,
      season,
      destination: destinationSlug || null,
    },
    exchangeRateProvenance: ILLUSTRATIVE_FX_CONVERSION_CONFIG,
    budgetEstimate,
    seasonalGuides: GOFA_SEASONAL_GUIDES,
    gatewayCorridors: GOFA_GATEWAY_CORRIDORS,
    itineraries,
  })
}
