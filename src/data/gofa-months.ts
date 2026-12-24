import type { BilingualText } from './gofa-destinations'
import { GOFA_SEASONAL_GUIDES, type SeasonalPlanningGuide } from './gofa-itineraries'

// Gofa month by month. Nothing here is new: each month takes the season note
// the trip planner already shows (GOFA_SEASONAL_GUIDES, a general guide with
// no weather records behind it yet) and any dated fact with a source. Months
// with no sourced fact say nothing more than the season note.

const SEASON_BY_MONTH: Record<number, SeasonalPlanningGuide['key']> = {
  1: 'dry_highland_peak',
  2: 'dry_highland_peak',
  3: 'green_harvest_shoulder',
  4: 'green_harvest_shoulder',
  5: 'green_harvest_shoulder',
  6: 'heavy_rains_caution',
  7: 'heavy_rains_caution',
  8: 'heavy_rains_caution',
  9: 'heavy_rains_caution',
  10: 'dry_highland_peak',
  11: 'dry_highland_peak',
  12: 'dry_highland_peak',
}

export function seasonForMonth(month: number): SeasonalPlanningGuide | undefined {
  return GOFA_SEASONAL_GUIDES.find((season) => season.key === SEASON_BY_MONTH[month])
}

export interface MonthNote {
  month: number
  text: BilingualText
  // The post or page the note rests on, and the date it went up.
  sourceUrl: string
  sourceDate: string
  // A story on the site that tells more.
  storySlug?: string
}

export const MONTH_NOTES: MonthNote[] = [
  {
    // Gofa Zone Tourism Department, own post of 1 Oct 2026 (Muse's batch 11):
    // "የጎፋ ጋዜ ማስቃላ በዓል በጋልማ ወረዳ በድምቀት ተከብሯል።"
    month: 10,
    text: {
      en: 'The Tourism Department reported that Gaze Masqala was celebrated in Galma woreda. The dates change each year, so ask the department before you plan a trip around it.',
      am: 'የቱሪዝም መምሪያው ጋዜ ማስቃላ በገልማ ወረዳ በድምቀት መከበሩን ዘግቧል። ቀኑ በየዓመቱ ስለሚለያይ ጉዞዎን ከማቀድዎ በፊት መምሪያውን ይጠይቁ።',
    },
    sourceUrl: 'https://www.facebook.com/story.php?story_fbid=122131139877250962&id=61587528870161',
    sourceDate: '2026-10-01',
    storySlug: 'gaze-masqala-and-yoo-masqala',
  },
]
