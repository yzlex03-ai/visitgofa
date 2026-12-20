import { PLANNER_DESTINATIONS } from '@/data/gofa-destinations'
import {
  GOFA_CURATED_ITINERARIES,
  type GofaCuratedItinerary,
  type ItineraryDurationCategory,
  type ItineraryTransportMode,
} from '@/data/gofa-itineraries'
import type { AppLocale } from '@/i18n/routing'

export const activityOptions = [
  { key: 'highland_trekking', label: { en: 'Highland walks', am: 'የደጋ የእግር ጉዞ' } },
  { key: 'dunguze_weaving', label: { en: 'Weaving and local crafts', am: 'ሽመናና የእጅ ሥራ' } },
  { key: 'buna_coffee', label: { en: 'Coffee tasting', am: 'የቡና ቅምሻ' } },
  { key: 'kawo_heritage', label: { en: 'Gofa history', am: 'የጎፋ ታሪክ' } },
  { key: 'maze_wildlife', label: { en: 'Wildlife watching', am: 'የዱር እንስሳት እይታ' } },
]

export interface TripPlan {
  mode: ItineraryDurationCategory
  days: number
  party: number
  tier: 'budget' | 'midrange' | 'premium'
  transport: ItineraryTransportMode
  guide: boolean
  stops: string[]
  activities: string[]
}

export function defaultPlan(
  itinerary: GofaCuratedItinerary = GOFA_CURATED_ITINERARIES[1],
): TripPlan {
  return {
    mode: itinerary.durationCategory,
    days: itinerary.durationDays,
    party: 2,
    tier: 'midrange',
    transport: itinerary.primaryTransportMode,
    guide: true,
    stops: [
      'sawla-highland-skyline-and-market',
      'bulki-and-gezei-gofa-cloud-ridges',
      'oyda-cultural-villages-and-terraces',
    ],
    activities: ['highland_trekking', 'dunguze_weaving', 'buna_coffee'],
  }
}

// Only these non-personal choices belong in a link. Do not copy the page query.
export function tripPath(locale: AppLocale, plan: TripPlan) {
  const query = new URLSearchParams({
    v: '1',
    mode: plan.mode,
    days: String(plan.days),
    party: String(plan.party),
    tier: plan.tier,
    transport: plan.transport,
    guide: plan.guide ? '1' : '0',
    stops: plan.stops.join(','),
    activities: plan.activities.join(','),
  })
  return `/${locale}/plan/builder?${query}#planner`
}

export type PlanQuery = Record<string, string | string[] | undefined>

function choices(value: string, options: string[]) {
  const selected = value === '' ? [] : value.split(',')
  if (
    new Set(selected).size !== selected.length ||
    selected.some((key) => !options.includes(key))
  ) {
    return null
  }
  return selected
}

// Reject an invalid plan as a unit. A partially restored trip could change the budget.
export function readPlan(query: PlanQuery): TripPlan | null {
  const { v, mode, days, party, tier, transport, guide, stops, activities } = query
  if (Object.keys(query).length === 0) return defaultPlan()
  if (
    v !== '1' ||
    (mode !== 'two_day' && mode !== 'four_day' && mode !== 'seven_day' && mode !== 'custom') ||
    typeof days !== 'string' ||
    !/^[1-9]\d?$/.test(days) ||
    Number(days) > 21 ||
    typeof party !== 'string' ||
    !/^[1-9]\d?$/.test(party) ||
    Number(party) > 30 ||
    (tier !== 'budget' && tier !== 'midrange' && tier !== 'premium') ||
    (transport !== 'mixed_4x4_and_trek' &&
      transport !== 'dedicated_4x4' &&
      transport !== 'regional_and_walk') ||
    (guide !== '1' && guide !== '0') ||
    typeof stops !== 'string' ||
    stops.length > 512 ||
    typeof activities !== 'string' ||
    activities.length > 128
  )
    return null

  const itinerary = GOFA_CURATED_ITINERARIES.find((item) => item.durationCategory === mode)
  if (mode !== 'custom' && itinerary?.durationDays !== Number(days)) return null
  const destinations = choices(
    stops,
    PLANNER_DESTINATIONS.map((item) => item.slug),
  )
  const interests = choices(
    activities,
    activityOptions.map((item) => item.key),
  )
  if (!destinations?.length || !interests) return null

  return {
    mode,
    days: Number(days),
    party: Number(party),
    tier,
    transport,
    guide: guide === '1',
    stops: destinations,
    activities: interests,
  }
}
