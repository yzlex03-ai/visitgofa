import { MAPPED_DESTINATIONS, type BilingualText } from './gofa-destinations'
import { CLOTH } from '../lib/cloth-colours'

export const TRAIL_CAUTION: BilingualText = {
  en: 'Route unverified. No GPX download is available.',
  am: 'መንገዱ አልተረጋገጠም። ለማውረድ የሚገኝ የGPX ፋይል የለም።',
}

export interface GofaTrailCorridor {
  id: string
  slug: string
  name: BilingualText
  summary: BilingualText
  mode: 'trekking' | 'overland_4x4' | 'cultural_walk'
  color: string
  areas: [string, string]
}

export const GOFA_TRAIL_CORRIDORS: GofaTrailCorridor[] = [
  {
    id: 'sawla-bulki-cloud-ridge-trek',
    slug: 'sawla-to-bulki-cloud-ridge-corridor',
    name: {
      en: 'Sawla and Bulki',
      am: 'ሳውላና ቡልቂ',
    },
    summary: {
      en: 'Ask in Sawla about travel to Bulki and local excursions in Geze Gofa.',
      am: 'ወደ ቡልቂ ስለሚደረገው ጉዞና በገዜ ጎፋ ስላሉ የጉብኝት አማራጮች በሳውላ ይጠይቁ።',
    },
    mode: 'trekking',
    color: CLOTH.greenDeep,
    areas: [
      'sawla-highland-skyline-and-market',
      'bulki-and-gezei-gofa-cloud-ridges',
    ],
  },
  {
    id: 'bulki-oyda-cultural-terrace-circuit',
    slug: 'bulki-to-oyda-cultural-terrace-circuit',
    name: {
      en: 'Bulki and Oyda',
      am: 'ቡልቂና ኦይዳ',
    },
    summary: {
      en: 'Arrange any community visit with a host before planning a walk.',
      am: 'የእግር ጉዞ ከማቀድዎ በፊት ከአካባቢው አስተናጋጅ ጋር ይነጋገሩ።',
    },
    mode: 'cultural_walk',
    color: CLOTH.redDeep,
    areas: [
      'bulki-and-gezei-gofa-cloud-ridges',
      'oyda-cultural-villages-and-terraces',
    ],
  },
  {
    id: 'sawla-maze-savanna-overland-corridor',
    slug: 'sawla-to-maze-savanna-wildlife-corridor',
    name: {
      en: 'Sawla and Maze National Park',
      am: 'ሳውላና ማዜ ብሔራዊ ፓርክ',
    },
    summary: {
      en: 'Ask park staff which entrance is open and what permits are needed.',
      am: 'ክፍት የሆነውን መግቢያና የሚያስፈልገውን ፈቃድ ከፓርኩ ሠራተኞች ያረጋግጡ።',
    },
    mode: 'overland_4x4',
    color: CLOTH.redDarker,
    areas: [
      'sawla-highland-skyline-and-market',
      'maze-valley-wildlife-corridor-zala',
    ],
  },
  {
    id: 'sawla-melo-koza-omo-escarpment-expedition',
    slug: 'sawla-to-melo-koza-omo-gorge-expedition',
    name: {
      en: 'Sawla and Melo Koza',
      am: 'ሳውላና መሎ ኮዛ',
    },
    summary: {
      en: 'Check current access to Toba with a local guide before setting out.',
      am: 'ከመነሳትዎ በፊት ወደ ቶባ የሚወስደውን መንገድ ሁኔታ ከአካባቢው አስጎብኚ ያረጋግጡ።',
    },
    mode: 'overland_4x4',
    color: CLOTH.green,
    areas: [
      'sawla-highland-skyline-and-market',
      'melo-koza-omo-gorge-escarpment',
    ],
  },
]

export function buildTrailGeoJsonFeatureCollection() {
  return {
    type: 'FeatureCollection' as const,
    features: GOFA_TRAIL_CORRIDORS.map((trail) => ({
      type: 'Feature' as const,
      properties: {
        id: trail.id,
        slug: trail.slug,
        nameEn: trail.name.en,
        nameAm: trail.name.am,
        mode: trail.mode,
        illustrative: true,
        color: trail.color,
      },
      geometry: {
        type: 'LineString' as const,
        coordinates: trail.areas.map(slug => {
          const area = MAPPED_DESTINATIONS.find(destination => destination.slug === slug)
          if (!area) throw new Error(`Missing area for ${trail.slug}`)
          return [area.coordinates.lng, area.coordinates.lat]
        }),
      },
    })),
  }
}
