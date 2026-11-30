import type { LocalizedText } from '@/data/gofa-destinations'

export type ItineraryDurationCategory =
  | 'two_day'
  | 'four_day'
  | 'seven_day'
  | 'custom'

export type ItineraryTravelStyle =
  | 'cultural_heritage'
  | 'highland_trekking'
  | 'overland_4x4_wildlife'
  | 'agro_culinary'

export type ItineraryTransportMode =
  | 'mixed_4x4_and_trek'
  | 'dedicated_4x4'
  | 'regional_and_walk'

export type SeasonalWindowKey =
  | 'dry_highland_peak'
  | 'green_harvest_shoulder'
  | 'heavy_rains_caution'

export type DataProvenanceTag = 'corridor_measured' | 'planning_estimate'

export interface ItineraryDailyStage {
  dayNumber: number
  stageTitle: LocalizedText
  overnightBase: LocalizedText
  destinationSlugs: string[]
  stageDistanceKm: number
  distanceProvenance: DataProvenanceTag
  targetElevationMeters: number
  estimatedTravelDuration: LocalizedText
  transportNotes: LocalizedText
  roadAndTrailConditionNote: LocalizedText
  accommodationRecommendation: LocalizedText
  relatedBusinessSlugs: string[]
  activities: LocalizedText[]
}

export interface GofaCuratedItinerary {
  slug: string
  durationCategory: ItineraryDurationCategory
  durationDays: number
  travelStyle: ItineraryTravelStyle
  primaryTransportMode: ItineraryTransportMode
  featured: boolean
  title: LocalizedText
  tagline: LocalizedText
  summary: LocalizedText
  startHub: LocalizedText
  endHub: LocalizedText
  totalEstimatedDistanceKm: number
  elevationRangeLabel: LocalizedText
  destinationSlugs: string[]
  relatedBusinessSlugs: string[]
  linkedTrailCorridorSlugs: string[]
  routeCoordinates: Array<[number, number]>
  dailyStages: ItineraryDailyStage[]
  recommendedSeasons: SeasonalWindowKey[]
  bestSeasonSummary: LocalizedText
  safetyAndLogisticsGuidance: LocalizedText
  illustrativeDefaultBudget: {
    partySizeBasis: number
    comfortTier: 'budget' | 'midrange' | 'premium'
    estimatedPerPersonEtb: number
    estimatedPerPersonUsd: number
    illustrativeExchangeRateEtbPerUsd: number
    exchangeRateConfigDate: string
    provenanceAndEstimateDisclaimer: LocalizedText
  }
}

export interface SeasonalPlanningGuide {
  key: SeasonalWindowKey
  monthsLabel: LocalizedText
  title: LocalizedText
  weatherAndTerrainSummary: LocalizedText
  roadAnd4x4Advisory: LocalizedText
  recommendedDestinationSlugs: string[]
}

export interface GatewayAccessCorridor {
  id: string
  originName: LocalizedText
  transportModeLabel: LocalizedText
  estimatedDistanceKm: number
  distanceProvenance: DataProvenanceTag
  estimatedTravelWindow: LocalizedText
  logisticsAdvisory: LocalizedText
}

/**
 * Master Prompt Section 6D compliance:
 * "Do not invent current exchange rates. Use a verifiable data source with a retrieval date,
 * or clearly disclose a manually configured illustrative exchange rate.
 * All estimated prices must be identified as estimates and must not be represented as confirmed supplier quotations."
 */
export const ILLUSTRATIVE_FX_CONVERSION_CONFIG = {
  etbPerUsd: 125.0,
  configuredAtDate: '2026-11-26',
  rateType: 'manually_configured_illustrative_rate' as const,
  disclosure: {
    en: 'Illustrative planning conversion rate manually configured on 2026-11-26 at 1 USD = 125.00 ETB. All ETB and USD figures below are non-binding planning estimates and are NOT confirmed supplier quotations.',
    am: 'ለጉዞ እቅድ ማሳያ ብቻ በ2026-11-26 የተቀመጠ የምንዛሬ ተመን (1 USD = 125.00 ETB)። ከታች የተዘረዘሩት የብር (ETB) እና የዶላር (USD) ዋጋዎች ለእቅድ ግምት ብቻ የቀረቡ ሲሆኑ የተረጋገጡ የአቅራቢዎች ዋጋ አይደሉም።',
  },
}

export const GOFA_SEASONAL_GUIDES: SeasonalPlanningGuide[] = [
  {
    key: 'dry_highland_peak',
    monthsLabel: { en: 'October – February', am: 'ጥቅምት – የካቲት' },
    title: {
      en: 'Dry Highland Peak, Gazze Celebrations & Clear Escarpment Views',
      am: 'የበጋ ደጋማ ወቅት፣ የጋዜ በዓላት እና ጥርት ያለ የተራራ እይታ',
    },
    weatherAndTerrainSummary: {
      en: 'Crisp mountain mornings across Bulki (2,540m) and Demba Gofa, dry ridge trails, and high visibility into the Omo gorge and Maze savanna.',
      am: 'በቡልቂ (2,540 ሜ) እና ደምባ ጎፋ ነፋሻማ የማለዳ አየር፣ ደረቅ የእግር ጉዞ መስመሮች እንዲሁም ወደ ኦሞ ሸለቆ እና ማዜ ሳቫና ጥርት ያለ እይታ የሚገኝበት ወቅት።',
    },
    roadAnd4x4Advisory: {
      en: 'Primary approaches to Sawla are dry; high-clearance 4x4 remains recommended for steep unpaved climbs to Melo Koza (Laha) and Bulki.',
      am: 'ወደ ሳውላ የሚወስዱ ዋና መንገዶች ደረቅ ናቸው፤ ነገር ግን ወደ መሎ ኮዛ (ላሃ) እና ቡልቂ ለሚደረጉ ዳገታማ ጉዞዎች ከፍ ያለ 4x4 ተሽከርካሪ ይመከራል።',
    },
    recommendedDestinationSlugs: [
      'sawla-highland-skyline-and-market',
      'bulki-and-gezei-gofa-cloud-ridges',
      'ancient-gofa-royal-hilltop-heritage',
      'maze-valley-wildlife-corridor-zala',
      'melo-koza-omo-gorge-escarpment',
      'oyda-cultural-villages-and-terraces',
    ],
  },
  {
    key: 'green_harvest_shoulder',
    monthsLabel: { en: 'March – May', am: 'መጋቢት – ግንቦት' },
    title: {
      en: 'Emerald Shoulder Season, White Honey Flora & Coffee Flowering',
      am: 'የበልግ አረንጓዴ ወቅት፣ የነጭ ማር አበባ እና የደን ቡና ወቅት',
    },
    weatherAndTerrainSummary: {
      en: 'Intermittent spring showers turn the Gezei Gofa and Oyda terraces vibrant green, coinciding with highland honey flora and shade-coffee blossoms.',
      am: 'መጠነኛ የበልግ ዝናብ የገዜ ጎፋ እና የኦይዳ እርከኖችን አረንጓዴ የሚያለብስበት፣ የደጋ ነጭ ማር አበባ እና የደን ቡና የሚያብብበት ወቅት።',
    },
    roadAnd4x4Advisory: {
      en: 'Afternoon showers can make clay ridge tracks slippery; schedule escarpment drives in the morning with a 4x4 vehicle.',
      am: 'የከሰዓት ዝናብ የሸክላ መንገዶችን ሊያዳልጥ ስለሚችል የተራራ ጉዞዎችን በማለዳ በ4x4 ተሽከርካሪ ማድረግ ይመከራል።',
    },
    recommendedDestinationSlugs: [
      'sawla-highland-skyline-and-market',
      'oyda-cultural-villages-and-terraces',
      'melo-koza-omo-gorge-escarpment',
      'bulki-and-gezei-gofa-cloud-ridges',
    ],
  },
  {
    key: 'heavy_rains_caution',
    monthsLabel: { en: 'June – September', am: 'ሰኔ – መስከረም' },
    title: {
      en: 'Kiremt Highland Rains, Misty Cloud Forests & Gazze Maskala Eve',
      am: 'የክረምት ዝናብ ወቅት፣ ጭጋጋማ ደኖች እና የጋዜ መስቀል ዋዜማ',
    },
    weatherAndTerrainSummary: {
      en: 'Heavy highland rainfall and dense mist across Bulki and Melo Koza; late September transitions into yellow Meskel daisies and Gazze Maskala homecoming festivities.',
      am: 'በቡልቂ እና መሎ ኮዛ ከባድ የክረምት ዝናብ እና ጭጋግ የሚበዛበት ሲሆን በመስከረም መጨረሻ ወደ አደይ አበባ እና የጋዜ መስቀል በዓል ይሸጋገራል።',
    },
    roadAnd4x4Advisory: {
      en: 'ADVISORY: Unpaved escarpment tracks require experienced local drivers and 4WD with low-range gearing; check local road conditions in Sawla before departing.',
      am: 'ማሳሰቢያ፦ ያልተነጠፉ የተራራ መንገዶች ልምድ ያለው ሹፌር እና ጠንካራ 4x4 ተሽከርካሪ ይጠይቃሉ፤ ከመነሳትዎ በፊት በሳውላ የመንገድ ሁኔታን ያረጋግጡ።',
    },
    recommendedDestinationSlugs: [
      'sawla-highland-skyline-and-market',
      'ancient-gofa-royal-hilltop-heritage',
    ],
  },
]

export const GOFA_GATEWAY_CORRIDORS: GatewayAccessCorridor[] = [
  {
    id: 'arba-minch-to-sawla',
    originName: {
      en: 'Arba Minch Airport (AMH) → Sawla Administrative Capital',
      am: 'ከአርባ ምንጭ አውሮፕላን ማረፊያ (AMH) → ሳውላ ዋና ከተማ',
    },
    transportModeLabel: {
      en: 'Domestic Flight to AMH + Overland 4x4 or Regional Minibus',
      am: 'የአገር ውስጥ በረራ ወደ አርባ ምንጭ + የ4x4 ወይም የሕዝብ ትራንስፖርት',
    },
    estimatedDistanceKm: 135,
    distanceProvenance: 'planning_estimate',
    estimatedTravelWindow: {
      en: 'Approx. 3–3.5 hrs overland (estimate depending on road & weather conditions)',
      am: 'በግምት ከ3–3.5 ሰዓት የመኪና ጉዞ (እንደ መንገዱ እና የአየር ሁኔታው የሚወሰን ግምት)',
    },
    logisticsAdvisory: {
      en: 'Primary air-to-road gateway for domestic and international visitors connecting from Addis Ababa Bole International Airport (ADD).',
      am: 'ከአዲስ አበባ ቦሌ አውሮፕላን ማረፊያ (ADD) በአርባ ምንጭ በኩል ወደ ጎፋ ዞን ለሚገቡ ጎብኚዎች ዋና መግቢያ መስመር።',
    },
  },
  {
    id: 'wolaita-sodo-to-sawla',
    originName: {
      en: 'Wolaita Sodo → Sawla Northern Overland Corridor',
      am: 'ከወላይታ ሶዶ → ሳውላ ሰሜናዊ የየብስ መስመር',
    },
    transportModeLabel: {
      en: 'Overland 4x4 or Inter-City Bus from Addis Ababa / Hawassa / Sodo',
      am: 'ከአዲስ አበባ / ሀዋሳ / ሶዶ በ4x4 ወይም በአገር አቋራጭ አውቶቡስ',
    },
    estimatedDistanceKm: 120,
    distanceProvenance: 'planning_estimate',
    estimatedTravelWindow: {
      en: 'Approx. 2.5–3.5 hrs overland from Wolaita Sodo (planning estimate)',
      am: 'ከወላይታ ሶዶ በግምት ከ2.5–3.5 ሰዓት የመኪና ጉዞ (የእቅድ ግምት)',
    },
    logisticsAdvisory: {
      en: 'Direct northern approach descending into the Gofa Zone highlands via Sawla.',
      am: 'ከሰሜን አቅጣጫ በቀጥታ ወደ ሳውላ እና የጎፋ ደጋማ አካባቢዎች የሚያስገባ መስመር።',
    },
  },
  {
    id: 'jinka-to-sawla-maze',
    originName: {
      en: 'Jinka Airport (BCO) → Maze Valley & Sawla Southern Circuit',
      am: 'ከጂንካ አውሮፕላን ማረፊያ (BCO) → የማዜ ሸለቆ እና ሳውላ ደቡባዊ መስመር',
    },
    transportModeLabel: {
      en: '4x4 Overland Circuit Linking Lower Omo & Gofa Highlands',
      am: 'የታችኛውን ኦሞ ሸለቆ ከጎፋ ደጋማ ተራሮች ጋር የሚያገናኝ የ4x4 መስመር',
    },
    estimatedDistanceKm: 145,
    distanceProvenance: 'planning_estimate',
    estimatedTravelWindow: {
      en: 'Approx. 3–4 hrs via Maze wildlife corridor (planning estimate)',
      am: 'በማዜ የዱር እንስሳት መስመር በኩል በግምት ከ3–4 ሰዓት (የእቅድ ግምት)',
    },
    logisticsAdvisory: {
      en: 'Ideal for travelers combining a lower Omo Valley cultural circuit with Gofa’s cooler cloud forests and Maze wildlife tracking.',
      am: 'የታችኛውን ኦሞ ሸለቆ ጉብኝት ከጎፋ ቀዝቃዛ ደጋማ ደኖች እና ከማዜ የዱር እንስሳት ጉብኝት ጋር ለሚያጣምሩ ተጓዦች ተመራጭ መስመር።',
    },
  },
]

export const GOFA_CURATED_ITINERARIES: GofaCuratedItinerary[] = [
  {
    slug: 'two-day-sawla-royal-hilltop-and-artisan-escape',
    durationCategory: 'two_day',
    durationDays: 2,
    travelStyle: 'cultural_heritage',
    primaryTransportMode: 'mixed_4x4_and_trek',
    featured: true,
    title: {
      en: '2-Day Sawla Artisan Market & Demba Gofa Royal Hilltop Escape',
      am: 'የ2 ቀናት የሳውላ የዱንጉዜ ጥበብ ገበያ እና የደምባ ጎፋ የነገሥታት ተራራ ጉዞ',
    },
    tagline: {
      en: 'A weekend highland introduction pairing Sawla’s Dunguze weaving heritage with a guided ascent to the ancient Kawo royal hilltop.',
      am: 'የሳውላ የዱንጉዜ ሽመና ቅርስን ከቀድሞ የጎፋ ነገሥታት (ካዎ) ታሪካዊ ተራራ የእግር ጉዞ ጋር የሚያጣምር የ2 ቀናት መርሐ-ግብር።',
    },
    summary: {
      en: 'Designed for short-stay visitors arriving in Sawla, this two-day route covers verified town and hilltop landmarks (1,520m to 2,380m) with clear distinction between measured corridor segments and illustrative time/cost estimates.',
      am: 'በሳውላ ለአጭር ጊዜ ለሚቆዩ ጎብኚዎች የተዘጋጀው ይህ የ2 ቀናት የጉዞ እቅድ ከ1,520 ሜትር እስከ 2,380 ሜትር ከፍታ ያሉ ታሪካዊ እና ባህላዊ መስህቦችን ያካትታል።',
    },
    startHub: { en: 'Sawla (1,520m)', am: 'ሳውላ (1,520 ሜ)' },
    endHub: { en: 'Sawla (1,520m)', am: 'ሳውላ (1,520 ሜ)' },
    totalEstimatedDistanceKm: 36,
    elevationRangeLabel: {
      en: '1,520m (Sawla) → 2,380m (Demba Gofa Royal Hilltop)',
      am: '1,520 ሜ (ሳውላ) → 2,380 ሜ (የደምባ ጎፋ የነገሥታት ተራራ)',
    },
    destinationSlugs: [
      'sawla-highland-skyline-and-market',
      'ancient-gofa-royal-hilltop-heritage',
    ],
    relatedBusinessSlugs: [
      'sample-sawla-gateway-hotel',
      'sample-sawla-cultural-kitchen',
      'sample-demba-gofa-heritage-guide',
      'sample-dunguze-weaving-coop',
    ],
    linkedTrailCorridorSlugs: ['sawla-to-bulki-cloud-ridge-corridor'],
    routeCoordinates: [
      [36.8852, 6.2994],
      [36.869, 6.2745],
      [36.854, 6.252],
    ],
    dailyStages: [
      {
        dayNumber: 1,
        stageTitle: {
          en: 'Day 1: Sawla Highland Skyline, Dunguze Looms & Traditional Buna Ceremony',
          am: 'ቀን 1፦ የሳውላ ከተማ እይታ፣ የዱንጉዜ ሽመና እና ባህላዊ የቡና ሥነ-ሥርዓት',
        },
        overnightBase: { en: 'Sawla Town (1,520m)', am: 'ሳውላ ከተማ (1,520 ሜ)' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
        stageDistanceKm: 8,
        distanceProvenance: 'planning_estimate',
        targetElevationMeters: 1520,
        estimatedTravelDuration: {
          en: 'Half-day town exploration & market walk (estimate: 3–4 hrs)',
          am: 'የግማሽ ቀን የከተማ እና የገበያ ጉብኝት (ግምት፦ 3–4 ሰዓት)',
        },
        transportNotes: {
          en: 'Walking and local town transport within Sawla.',
          am: 'በሳውላ ከተማ ውስጥ የእግር ጉዞ እና የከተማ ትራንስፖርት።',
        },
        roadAndTrailConditionNote: {
          en: 'Town routes in Sawla are accessible year-round; carry sun and rain protection.',
          am: 'የሳውላ ከተማ መንገዶችዓመቱን ሙሉ ክፍት ናቸው።',
        },
        accommodationRecommendation: {
          en: 'Town hotel in Sawla (see Sample Listing: Sawla Gateway Hotel [Sample Listing] in Directory)',
          am: 'በሳውላ የከተማ ሆቴል (በማውጫው ውስጥ የሙከራ ዝርዝር፦ ሳውላ ጌትዌይ ሆቴል ይመልከቱ)',
        },
        relatedBusinessSlugs: [
          'sample-sawla-gateway-hotel',
          'sample-sawla-cultural-kitchen',
          'sample-dunguze-weaving-coop',
        ],
        activities: [
          {
            en: 'Explore Sawla’s Dunguze handwoven textile and highland white-honey market stalls',
            am: 'የሳውላ የዱንጉዜ ባህላዊ ሽመና እና የደጋ ነጭ ማር የገበያ ማዕከላትን መጎብኘት',
          },
          {
            en: 'Attend an evening highland coffee ceremony and traditional Gofa dinner',
            am: 'የምሽት ባህላዊ የቡና ሥነ-ሥርዓት እና የጎፋ ባህላዊ እራት መቋደስ',
          },
        ],
      },
      {
        dayNumber: 2,
        stageTitle: {
          en: 'Day 2: Ascent to Ancient Gofa Royal Hilltop Heritage Grounds & Return to Sawla',
          am: 'ቀን 2፦ ወደ ቀድሞ የጎፋ ነገሥታት ታሪካዊ ተራራ ጉዞ እና መልስ ወደ ሳውላ',
        },
        overnightBase: { en: 'Sawla or Onward Departure', am: 'ሳውላ ወይም የመልስ ጉዞ' },
        destinationSlugs: ['ancient-gofa-royal-hilltop-heritage'],
        stageDistanceKm: 28,
        distanceProvenance: 'corridor_measured',
        targetElevationMeters: 2380,
        estimatedTravelDuration: {
          en: '4–5 hrs round-trip 4x4 approach + guided heritage ridge walk (estimate)',
          am: 'ከ4–5 ሰዓት የደርሶ መልስ የ4x4 እና በአስጎብኚ የሚመራ የተራራ የእግር ጉዞ (ግምት)',
        },
        transportNotes: {
          en: '4x4 transfer along the Sawla–Demba Gofa saddle followed by a guided hilltop walk.',
          am: 'በሳውላ–ደምባ ጎፋ መስመር የ4x4 ትራንስፖርት እና የእግር ጉዞ።',
        },
        roadAndTrailConditionNote: {
          en: 'Steep highland ascent (+860m above Sawla); unpaved ridge sections require 4x4 after rain.',
          am: 'ከሳውላ +860 ሜትር ከፍታ የሚወጣ ዳገታማ መስመር፤ በዝናብ ወቅት የ4x4 ተሽከርካሪ ይጠይቃል።',
        },
        accommodationRecommendation: {
          en: 'Sawla town hotel or onward transfer',
          am: 'የሳውላ ከተማ ሆቴል ወይም የመልስ ጉዞ',
        },
        relatedBusinessSlugs: ['sample-demba-gofa-heritage-guide'],
        activities: [
          {
            en: 'Guided oral-history walk through the sacred Kawo royal council hilltop groves (2,380m)',
            am: 'በ2,380 ሜትር ከፍታ ላይ በሚገኘው የካዎ ነገሥታት ታሪካዊ ስፍራ በአስጎብኚ የሚመራ ጉብኝት',
          },
          {
            en: 'Panoramic photography over the Sawla basin and Demba Gofa ridges',
            am: 'የሳውላ ሸለቆን እና የደምባ ጎፋ ተራሮችን ከከፍታ ላይ መመልከት',
          },
        ],
      },
    ],
    recommendedSeasons: ['dry_highland_peak', 'green_harvest_shoulder'],
    bestSeasonSummary: {
      en: 'Best from October to May for clear hilltop vistas and dry ridge footpaths.',
      am: 'ከጥቅምት እስከ ግንቦት ለጠራ የተራራ እይታ እና ለደረቅ የእግር ጉዞ መስመር ተመራጭ ነው።',
    },
    safetyAndLogisticsGuidance: {
      en: 'Respect local community protocol at royal heritage sites by travelling with an accredited local guide and requesting permission before photographing elders.',
      am: 'በታሪካዊ የነገሥታት ስፍራዎች የአካባቢውን ባህል ለማክበር ከአካባቢው አስጎብኚ ጋር ይጓዙ፤ ፎቶ ከማንሳትዎ በፊት ፈቃድ ይጠይቁ።',
    },
    illustrativeDefaultBudget: {
      partySizeBasis: 2,
      comfortTier: 'midrange',
      estimatedPerPersonEtb: 11500,
      estimatedPerPersonUsd: 92,
      illustrativeExchangeRateEtbPerUsd: 125.0,
      exchangeRateConfigDate: '2026-11-26',
      provenanceAndEstimateDisclaimer:
        ILLUSTRATIVE_FX_CONVERSION_CONFIG.disclosure,
    },
  },
  {
    slug: 'four-day-bulki-cloud-forest-and-oyda-cultural-circuit',
    durationCategory: 'four_day',
    durationDays: 4,
    travelStyle: 'highland_trekking',
    primaryTransportMode: 'mixed_4x4_and_trek',
    featured: true,
    title: {
      en: '4-Day Bulki Cloud Forest Ridges & Oyda Terraced Villages Circuit',
      am: 'የ4 ቀናት የቡልቂ ጭጋጋማ ደኖች እና የኦይዳ ባህላዊ የእርከን መንደሮች ጉዞ',
    },
    tagline: {
      en: 'Traverse Gofa’s highest bamboo ridges (2,540m) from Sawla to Bulki and the sculpted agricultural terraces of Oyda.',
      am: 'ከሳውላ ተነስቶ በ2,540 ሜትር ከፍታ ላይ የሚገኙትን የቡልቂ የቀርከሃ ደኖች እና የኦይዳ ባህላዊ የእርከን መንደሮችን የሚያስጎበኝ የ4 ቀናት ጉዞ።',
    },
    summary: {
      en: 'Combines two mapped trekking corridors (Sawla → Bulki 24.5 km and Bulki → Oyda 19.0 km) with highland coffee ceremonies, Dunguze weaving visits, and community-guided walks.',
      am: 'ሁለት የተመዘገቡ የተራራ መስመሮችን (ከሳውላ → ቡልቂ 24.5 ኪ.ሜ እና ከቡልቂ → ኦይዳ 19.0 ኪ.ሜ) ከባህላዊ የቡና ሥነ-ሥርዓት እና የዱንጉዜ ጥበብ ጉብኝት ጋር ያጣምራል።',
    },
    startHub: { en: 'Sawla (1,520m)', am: 'ሳውላ (1,520 ሜ)' },
    endHub: { en: 'Sawla (1,520m)', am: 'ሳውላ (1,520 ሜ)' },
    totalEstimatedDistanceKm: 86,
    elevationRangeLabel: {
      en: '1,520m (Sawla) → 2,540m (Bulki) → 1,950m (Oyda)',
      am: '1,520 ሜ (ሳውላ) → 2,540 ሜ (ቡልቂ) → 1,950 ሜ (ኦይዳ)',
    },
    destinationSlugs: [
      'sawla-highland-skyline-and-market',
      'ancient-gofa-royal-hilltop-heritage',
      'bulki-and-gezei-gofa-cloud-ridges',
      'oyda-cultural-villages-and-terraces',
    ],
    relatedBusinessSlugs: [
      'sample-sawla-gateway-hotel',
      'sample-bulki-highland-guesthouse',
      'sample-oyda-buna-house',
      'sample-demba-gofa-heritage-guide',
      'sample-dunguze-weaving-coop',
    ],
    linkedTrailCorridorSlugs: [
      'sawla-to-bulki-cloud-ridge-corridor',
      'bulki-to-oyda-cultural-terrace-circuit',
    ],
    routeCoordinates: [
      [36.8852, 6.2994],
      [36.854, 6.252],
      [36.8333, 6.2167],
      [36.809, 6.158],
      [36.785, 6.095],
      [36.8852, 6.2994],
    ],
    dailyStages: [
      {
        dayNumber: 1,
        stageTitle: {
          en: 'Day 1: Sawla Basecamp Orientation & Demba Gofa Royal Hilltop Ridge',
          am: 'ቀን 1፦ የሳውላ መነሻ ቅኝት እና የደምባ ጎፋ የነገሥታት ተራራ ጉብኝት',
        },
        overnightBase: { en: 'Sawla Town (1,520m)', am: 'ሳውላ ከተማ (1,520 ሜ)' },
        destinationSlugs: [
          'sawla-highland-skyline-and-market',
          'ancient-gofa-royal-hilltop-heritage',
        ],
        stageDistanceKm: 18,
        distanceProvenance: 'planning_estimate',
        targetElevationMeters: 2380,
        estimatedTravelDuration: {
          en: '4 hrs afternoon heritage excursion (planning estimate)',
          am: 'የ4 ሰዓት የከሰዓት ታሪካዊ ጉብኝት (የእቅድ ግምት)',
        },
        transportNotes: {
          en: '4x4 transfer from Sawla with local heritage guide.',
          am: 'ከሳውላ በ4x4 ተሽከርካሪ ከአካባቢ አስጎብኚ ጋር።',
        },
        roadAndTrailConditionNote: {
          en: 'Gravel and mountain track; bring layered clothing for cooler hilltop breezes.',
          am: 'የጠጠር እና የተራራ መንገድ፤ ለደጋው ቅዝቃዜ ተደራራቢ ልብስ ይያዙ።',
        },
        accommodationRecommendation: {
          en: 'Sawla town hotel (Sample Listing: Sawla Gateway Hotel [Sample Listing])',
          am: 'የሳውላ ከተማ ሆቴል (የሙከራ ዝርዝር፦ ሳውላ ጌትዌይ ሆቴል)',
        },
        relatedBusinessSlugs: [
          'sample-sawla-gateway-hotel',
          'sample-demba-gofa-heritage-guide',
        ],
        activities: [
          {
            en: 'Trail briefing in Sawla and afternoon walk across the Demba Gofa royal ridge',
            am: 'በሳውላ የጉዞ ገለጻ እና የደምባ ጎፋ የነገሥታት ተራራ የእግር ጉዞ',
          },
        ],
      },
      {
        dayNumber: 2,
        stageTitle: {
          en: 'Day 2: Sawla → Bulki (Gezei Gofa) Cloud Forest Corridor (2,540m)',
          am: 'ቀን 2፦ ከሳውላ → ቡልቂ (ገዜ ጎፋ) ጭጋጋማ ደን መስመር (2,540 ሜ)',
        },
        overnightBase: {
          en: 'Bulki Highland Town (2,540m)',
          am: 'ቡልቂ ደጋማ ከተማ (2,540 ሜ)',
        },
        destinationSlugs: ['bulki-and-gezei-gofa-cloud-ridges'],
        stageDistanceKm: 24.5,
        distanceProvenance: 'corridor_measured',
        targetElevationMeters: 2540,
        estimatedTravelDuration: {
          en: '6–7 hrs full-day ridge trek or 45-min 4x4 + cloud-forest hike',
          am: 'ከ6–7 ሰዓት የሙሉ ቀን የእግር ጉዞ ወይም የ45 ደቂቃ የ4x4 ጉዞ እና የደን ጉብኝት',
        },
        transportNotes: {
          en: 'Follows GPX corridor sawla-to-bulki-cloud-ridge-corridor (+1,080m ascent).',
          am: 'የsawla-to-bulki-cloud-ridge-corridor የGPX መስመርን ይከተላል (+1,080 ሜ ከፍታ)።',
        },
        roadAndTrailConditionNote: {
          en: 'High-altitude mountain trail reaching 2,540m; morning mist is common year-round.',
          am: 'እስከ 2,540 ሜትር ከፍታ የሚደርስ የተራራ መስመር፤ የማለዳ ጭጋግ የተለመደ ነው።',
        },
        accommodationRecommendation: {
          en: 'Highland guesthouse in Bulki (Sample Listing: Bulki Cloud Ridge Guesthouse [Sample Listing])',
          am: 'በቡልቂ የደጋ እንግዳ ማረፊያ (የሙከራ ዝርዝር፦ ቡልኪ ደጋ እንግዳ ማረፊያ)',
        },
        relatedBusinessSlugs: [
          'sample-bulki-highland-guesthouse',
          'sample-dunguze-weaving-coop',
        ],
        activities: [
          {
            en: 'Trek through highland bamboo groves and giant enset gardens around Bulki',
            am: 'በቡልቂ ዙሪያ በሚገኙ የቀርከሃ ደኖች እና የእንሰት ማሳዎች ውስጥ የእግር ጉዞ',
          },
          {
            en: 'Visit Gezei Gofa Dunguze weavers and white-honey apiculture homesteads',
            am: 'የገዜ ጎፋ የዱንጉዜ ሸማኔዎችን እና የደጋ ነጭ ማር አምራቾችን መጎብኘት',
          },
        ],
      },
      {
        dayNumber: 3,
        stageTitle: {
          en: 'Day 3: Bulki → Oyda Cultural Villages & Sculpted Terraces Traverse',
          am: 'ቀን 3፦ ከቡልቂ → የኦይዳ ባህላዊ መንደሮች እና የእርከን ተራሮች ጉዞ',
        },
        overnightBase: {
          en: 'Oyda / Bulki Highland Base (1,950m–2,540m)',
          am: 'ኦይዳ / ቡልቂ ማረፊያ (1,950–2,540 ሜ)',
        },
        destinationSlugs: ['oyda-cultural-villages-and-terraces'],
        stageDistanceKm: 19.0,
        distanceProvenance: 'corridor_measured',
        targetElevationMeters: 1950,
        estimatedTravelDuration: {
          en: '5–6 hrs guided village-to-village walk along terraced ridges',
          am: 'ከ5–6 ሰዓት በአስጎብኚ የሚመራ የመንደር ለመንደር የእግር ጉዞ',
        },
        transportNotes: {
          en: 'Follows GPX corridor bulki-to-oyda-cultural-terrace-circuit with 4x4 support pickup.',
          am: 'የbulki-to-oyda-cultural-terrace-circuit የGPX መስመርን ከ4x4 ድጋፍ ጋር ይከተላል።',
        },
        roadAndTrailConditionNote: {
          en: 'Stepped agricultural footpaths and hillside tracks; sturdy hiking boots required.',
          am: 'የእርከን መንገዶች እና ኮረብታማ መስመሮች፤ ለእግር ጉዞ ምቹ ጫማ ያስፈልጋል።',
        },
        accommodationRecommendation: {
          en: 'Bulki guesthouse or return transfer to Sawla',
          am: 'በቡልቂ እንግዳ ማረፊያ ወይም ወደ ሳውላ መመለስ',
        },
        relatedBusinessSlugs: ['sample-oyda-buna-house'],
        activities: [
          {
            en: 'Experience Oyda bamboo homestead architecture and highland Buna hospitality',
            am: 'የኦይዳ ባህላዊ የቀርከሃ ቤት አሠራርን እና የደጋ ቡና መስተንግዶን መካፈል',
          },
        ],
      },
      {
        dayNumber: 4,
        stageTitle: {
          en: 'Day 4: Highland Descent to Sawla Spice & Textile Market',
          am: 'ቀን 4፦ ወደ ሳውላ የቅመማ ቅመም እና የሸማ ገበያ መመለስ',
        },
        overnightBase: { en: 'Sawla Departure Hub', am: 'ሳውላ የመልስ መነሻ' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
        stageDistanceKm: 24.5,
        distanceProvenance: 'corridor_measured',
        targetElevationMeters: 1520,
        estimatedTravelDuration: {
          en: '1.5–2 hrs morning 4x4 return + market visit (estimate)',
          am: 'ከ1.5–2 ሰዓት የማለዳ የ4x4 መልስ ጉዞ እና የገበያ ጉብኝት (ግምት)',
        },
        transportNotes: {
          en: '4x4 descent from Bulki/Oyda back to Sawla.',
          am: 'ከቡልቂ/ኦይዳ ወደ ሳውላ በ4x4 ተሽከርካሪ መመለስ።',
        },
        roadAndTrailConditionNote: {
          en: 'Mountain descent; allow extra buffer time during wet months.',
          am: 'ቁልቁለታማ የተራራ መንገድ፤ በዝናብ ወቅት ተጨማሪ ጊዜ ይመድቡ።',
        },
        accommodationRecommendation: {
          en: 'Onward connection toward Arba Minch, Wolaita Sodo, or Jinka',
          am: 'ወደ አርባ ምንጭ፣ ወላይታ ሶዶ ወይም ጂንካ ጉዞ መቀጠል',
        },
        relatedBusinessSlugs: ['sample-sawla-cultural-kitchen'],
        activities: [
          {
            en: 'Purchase traceable Gezei Gofa white honey, korarima pods, and Dunguze textiles in Sawla',
            am: 'በሳውላ የገዜ ጎፋ ነጭ ማር፣ ኮረሪማ እና የዱንጉዜ ልብሶችን መሸመት',
          },
        ],
      },
    ],
    recommendedSeasons: ['dry_highland_peak', 'green_harvest_shoulder'],
    bestSeasonSummary: {
      en: 'Ideal October–February for dry ridge trekking, or March–May for lush green terrace photography.',
      am: 'ለደረቅ የእግር ጉዞ ከጥቅምት–የካቲት፣ ለአረንጓዴ የተፈጥሮ ውበት ከመጋቢት–ግንቦት ተመራጭ ነው።',
    },
    safetyAndLogisticsGuidance: {
      en: 'At 2,540m in Bulki, night temperatures drop sharply; pack thermal layers, rain shell, and offline GPX tracks downloaded from VisitGofa.com/map.',
      am: 'በ2,540 ሜትር ከፍታ በቡልቂ ምሽት ላይ ስለሚቀዘቅዝ የብርድ ልብስ፣ የዝናብ መከላከያ እና ከVisitGofa.com/map የወረደ የGPX ካርታ ይያዙ።',
    },
    illustrativeDefaultBudget: {
      partySizeBasis: 2,
      comfortTier: 'midrange',
      estimatedPerPersonEtb: 24500,
      estimatedPerPersonUsd: 196,
      illustrativeExchangeRateEtbPerUsd: 125.0,
      exchangeRateConfigDate: '2026-11-26',
      provenanceAndEstimateDisclaimer:
        ILLUSTRATIVE_FX_CONVERSION_CONFIG.disclosure,
    },
  },
  {
    slug: 'seven-day-grand-gofa-escarpment-and-maze-savanna-expedition',
    durationCategory: 'seven_day',
    durationDays: 7,
    travelStyle: 'overland_4x4_wildlife',
    primaryTransportMode: 'dedicated_4x4',
    featured: true,
    title: {
      en: '7-Day Grand Gofa 4x4 Expedition: Melo Koza Omo Gorge to Maze Savanna',
      am: 'የ7 ቀናት ታላቁ የጎፋ 4x4 ጉዞ፦ ከመሎ ኮዛ የኦሞ ሸለቆ እስከ ማዜ ሳቫና',
    },
    tagline: {
      en: 'The complete Gofa Zone traverse linking all six flagship destinations across 1,050m savanna plains and 2,540m cloud ridges.',
      am: 'ስድስቱንም የጎፋ ዞን ዋና መዳረሻዎች ከ1,050 ሜትር የሳቫና መስክ እስከ 2,540 ሜትር ደጋማ ተራሮች የሚያገናኝ ሙሉ የ7 ቀናት ጉዞ።',
    },
    summary: {
      en: 'Integrates all four mapped GPX corridors across Sawla, Demba Gofa, Bulki (Gezei Gofa), Oyda, Melo Koza (Laha), and the Maze Valley wildlife corridor.',
      am: 'አራቱንም የGPX መስመሮች በማካተት ሳውላን፣ ደምባ ጎፋን፣ ቡልቂን (ገዜ ጎፋ)፣ ኦይዳን፣ መሎ ኮዛን (ላሃ) እና የማዜ ሸለቆ የዱር እንስሳት መስመርን ያስጎበኛል።',
    },
    startHub: { en: 'Sawla (1,520m)', am: 'ሳውላ (1,520 ሜ)' },
    endHub: { en: 'Sawla (1,520m)', am: 'ሳውላ (1,520 ሜ)' },
    totalEstimatedDistanceKm: 284,
    elevationRangeLabel: {
      en: '1,050m (Maze Savanna) → 2,540m (Bulki Cloud Ridge)',
      am: '1,050 ሜ (የማዜ ሳቫና) → 2,540 ሜ (የቡልቂ ተራራ ጫፍ)',
    },
    destinationSlugs: [
      'sawla-highland-skyline-and-market',
      'ancient-gofa-royal-hilltop-heritage',
      'bulki-and-gezei-gofa-cloud-ridges',
      'oyda-cultural-villages-and-terraces',
      'melo-koza-omo-gorge-escarpment',
      'maze-valley-wildlife-corridor-zala',
    ],
    relatedBusinessSlugs: [
      'sample-sawla-gateway-hotel',
      'sample-bulki-highland-guesthouse',
      'sample-gofa-expeditions-operator',
      'sample-gofa-4x4-overland',
      'sample-demba-gofa-heritage-guide',
      'sample-dunguze-weaving-coop',
    ],
    linkedTrailCorridorSlugs: [
      'sawla-to-bulki-cloud-ridge-corridor',
      'bulki-to-oyda-cultural-terrace-circuit',
      'sawla-to-melo-koza-omo-gorge-expedition',
      'sawla-to-maze-savanna-wildlife-corridor',
    ],
    routeCoordinates: [
      [36.8852, 6.2994],
      [36.854, 6.252],
      [36.8333, 6.2167],
      [36.785, 6.095],
      [36.8852, 6.2994],
      [36.612, 6.465],
      [36.8852, 6.2994],
      [37.145, 6.185],
    ],
    dailyStages: [
      {
        dayNumber: 1,
        stageTitle: {
          en: 'Day 1: Arrival in Sawla & Highland Market Cultural Immersion',
          am: 'ቀን 1፦ በሳውላ መድረስ እና የከተማው ባህላዊ ገበያ ጉብኝት',
        },
        overnightBase: { en: 'Sawla (1,520m)', am: 'ሳውላ (1,520 ሜ)' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
        stageDistanceKm: 10,
        distanceProvenance: 'planning_estimate',
        targetElevationMeters: 1520,
        estimatedTravelDuration: {
          en: '3 hrs town orientation & logistics check (estimate)',
          am: 'የ3 ሰዓት የከተማ ቅኝት እና የጉዞ ዝግጅት (ግምት)',
        },
        transportNotes: {
          en: '4x4 expedition briefing and gear check in Sawla.',
          am: 'በሳውላ የ4x4 ተሽከርካሪ እና የጉዞ ዝግጅት ፍተሻ።',
        },
        roadAndTrailConditionNote: {
          en: 'Confirm multi-day fuel, drinking water, and local guide coordination in Sawla.',
          am: 'ለብዙ ቀናት የሚሆን ነዳጅ፣ የመጠጥ ውሃ እና የአስጎብኚ ቅንጅትን በሳውላ ያረጋግጡ።',
        },
        accommodationRecommendation: {
          en: 'Sawla town hotel (Sample Listing: Sawla Gateway Hotel [Sample Listing])',
          am: 'የሳውላ ከተማ ሆቴል (የሙከራ ዝርዝር፦ ሳውላ ጌትዌይ ሆቴል)',
        },
        relatedBusinessSlugs: [
          'sample-sawla-gateway-hotel',
          'sample-gofa-expeditions-operator',
        ],
        activities: [
          {
            en: 'Meet expedition driver/guide and inspect Sawla’s Dunguze weaving quarter',
            am: 'ከአስጎብኚው ጋር መገናኘት እና የሳውላ የዱንጉዜ ሽመና ሰፈርን መጎብኘት',
          },
        ],
      },
      {
        dayNumber: 2,
        stageTitle: {
          en: 'Day 2: Sawla → Demba Gofa Royal Hilltop → Bulki Cloud Forest (2,540m)',
          am: 'ቀን 2፦ ከሳውላ → የደምባ ጎፋ ነገሥታት ተራራ → ቡልቂ ጭጋጋማ ደን (2,540 ሜ)',
        },
        overnightBase: { en: 'Bulki (2,540m)', am: 'ቡልቂ (2,540 ሜ)' },
        destinationSlugs: [
          'ancient-gofa-royal-hilltop-heritage',
          'bulki-and-gezei-gofa-cloud-ridges',
        ],
        stageDistanceKm: 24.5,
        distanceProvenance: 'corridor_measured',
        targetElevationMeters: 2540,
        estimatedTravelDuration: {
          en: 'Full-day heritage stop & cloud-ridge ascent (5–6 hrs)',
          am: 'የሙሉ ቀን ታሪካዊ ጉብኝት እና ወደ ቡልቂ ከፍታ መውጣት (5–6 ሰዓት)',
        },
        transportNotes: {
          en: 'Follows GPX corridor sawla-to-bulki-cloud-ridge-corridor.',
          am: 'የsawla-to-bulki-cloud-ridge-corridor የGPX መስመርን ይከተላል።',
        },
        roadAndTrailConditionNote: {
          en: '+1,080m climb along highland escarpment road; 4x4 recommended.',
          am: '+1,080 ሜትር ዳገታማ የተራራ መንገድ፤ የ4x4 ተሽከርካሪ ይመከራል።',
        },
        accommodationRecommendation: {
          en: 'Bulki highland guesthouse (Sample Listing: Bulki Cloud Ridge Guesthouse [Sample Listing])',
          am: 'የቡልቂ እንግዳ ማረፊያ (የሙከራ ዝርዝር፦ ቡልኪ ደጋ እንግዳ ማረፊያ)',
        },
        relatedBusinessSlugs: [
          'sample-bulki-highland-guesthouse',
          'sample-demba-gofa-heritage-guide',
        ],
        activities: [
          {
            en: 'Stop at Ancient Gofa Royal Hilltop (2,380m) before continuing to Bulki (2,540m)',
            am: 'ወደ ቡልቂ (2,540 ሜ) ከመቀጠል በፊት የጎፋ ነገሥታት ታሪካዊ ተራራን (2,380 ሜ) መጎብኘት',
          },
        ],
      },
      {
        dayNumber: 3,
        stageTitle: {
          en: 'Day 3: Bulki → Oyda Terraced Villages Cultural Walk & Return to Sawla',
          am: 'ቀን 3፦ ከቡልቂ → የኦይዳ ባህላዊ የእርከን መንደሮች ጉብኝት እና መልስ ወደ ሳውላ',
        },
        overnightBase: { en: 'Sawla (1,520m)', am: 'ሳውላ (1,520 ሜ)' },
        destinationSlugs: ['oyda-cultural-villages-and-terraces'],
        stageDistanceKm: 43.5,
        distanceProvenance: 'corridor_measured',
        targetElevationMeters: 1950,
        estimatedTravelDuration: {
          en: '5–6 hrs guided walk + late-afternoon 4x4 return to Sawla',
          am: 'ከ5–6 ሰዓት የእግር ጉዞ እና ከሰዓት በኋላ ወደ ሳውላ በ4x4 መመለስ',
        },
        transportNotes: {
          en: '19.0 km Bulki–Oyda corridor plus 24.5 km return transfer to Sawla.',
          am: '19.0 ኪ.ሜ የቡልቂ–ኦይዳ መስመር እና 24.5 ኪ.ሜ ወደ ሳውላ የመልስ ጉዞ።',
        },
        roadAndTrailConditionNote: {
          en: 'Terraced village footpaths and mountain road descent.',
          am: 'የመንደር የእግር መንገዶች እና የተራራ መውረጃ።',
        },
        accommodationRecommendation: {
          en: 'Sawla town hotel',
          am: 'የሳውላ ከተማ ሆቴል',
        },
        relatedBusinessSlugs: ['sample-oyda-buna-house'],
        activities: [
          {
            en: 'Guided walk through Oyda’s contoured terraces and traditional bamboo compounds',
            am: 'በኦይዳ የተራራ እርከኖች እና የቀርከሃ መንደሮች ውስጥ በአስጎብኚ የሚመራ ጉብኝት',
          },
        ],
      },
      {
        dayNumber: 4,
        stageTitle: {
          en: 'Day 4: Sawla → Melo Koza (Laha) Shade-Coffee Forest & Omo Gorge Rim',
          am: 'ቀን 4፦ ከሳውላ → መሎ ኮዛ (ላሃ) የደን ቡና እና የኦሞ ሸለቆ ጠርዝ ጉዞ',
        },
        overnightBase: {
          en: 'Laha / Melo Koza Highland Base (2,180m)',
          am: 'ላሃ / መሎ ኮዛ ማረፊያ (2,180 ሜ)',
        },
        destinationSlugs: ['melo-koza-omo-gorge-escarpment'],
        stageDistanceKm: 64.0,
        distanceProvenance: 'corridor_measured',
        targetElevationMeters: 2180,
        estimatedTravelDuration: {
          en: '2.5–3.5 hrs 4x4 expedition drive + afternoon coffee-forest walk',
          am: 'ከ2.5–3.5 ሰዓት የ4x4 ጉዞ እና የከሰዓት የደን ቡና ማሳ ጉብኝት',
        },
        transportNotes: {
          en: 'Follows GPX corridor sawla-to-melo-koza-omo-gorge-expedition (64.0 km).',
          am: 'የsawla-to-melo-koza-omo-gorge-expedition የGPX መስመርን ይከተላል (64.0 ኪ.ሜ)።',
        },
        roadAndTrailConditionNote: {
          en: 'Remote northwestern escarpment corridor; high-clearance 4x4 mandatory.',
          am: 'ሰሜን ምዕራብ የተራራ መስመር፤ ከፍ ያለ የ4x4 ተሽከርካሪ የግድ ያስፈልጋል።',
        },
        accommodationRecommendation: {
          en: 'Local guesthouse in Laha (Melo Koza) arranged via tour operator',
          am: 'በላሃ (መሎ ኮዛ) በአስጎብኚ ድርጅት በኩል የሚዘጋጅ የእንግዳ ማረፊያ',
        },
        relatedBusinessSlugs: ['sample-gofa-4x4-overland'],
        activities: [
          {
            en: 'Walk beneath wild shade-grown Arabica coffee canopies and korarima spice gardens',
            am: 'በተፈጥሮ ጥላ ስር በሚበቅሉ የአረቢካ ቡና ደኖች እና የኮረሪማ ማሳዎች ውስጥ መዘዋወር',
          },
        ],
      },
      {
        dayNumber: 5,
        stageTitle: {
          en: 'Day 5: Omo Gorge Rim Sunrise Overlook & Return Overland to Sawla',
          am: 'ቀን 5፦ የኦሞ ሸለቆ የማለዳ ፀሐይ መውጫ እይታ እና መልስ ወደ ሳውላ',
        },
        overnightBase: { en: 'Sawla (1,520m)', am: 'ሳውላ (1,520 ሜ)' },
        destinationSlugs: [
          'melo-koza-omo-gorge-escarpment',
          'sawla-highland-skyline-and-market',
        ],
        stageDistanceKm: 64.0,
        distanceProvenance: 'corridor_measured',
        targetElevationMeters: 1520,
        estimatedTravelDuration: {
          en: 'Morning gorge viewpoint + 2.5–3.5 hrs 4x4 return to Sawla',
          am: 'የማለዳ የሸለቆ እይታ እና ከ2.5–3.5 ሰዓት ወደ ሳውላ የመልስ ጉዞ',
        },
        transportNotes: {
          en: 'Return along the 64.0 km Melo Koza–Sawla highland corridor.',
          am: 'በ64.0 ኪ.ሜ የመሎ ኮዛ–ሳውላ መስመር መመለስ።',
        },
        roadAndTrailConditionNote: {
          en: 'Depart Laha by mid-morning to complete the highland drive in full daylight.',
          am: 'ጉዞውን በቀን ብርሃን ለማጠናቀቅ ከላሃ በማለዳ መነሳት ይመከራል።',
        },
        accommodationRecommendation: {
          en: 'Sawla town hotel',
          am: 'የሳውላ ከተማ ሆቴል',
        },
        relatedBusinessSlugs: ['sample-sawla-gateway-hotel'],
        activities: [
          {
            en: 'Sunrise vista over the middle Omo River canyon from Melo Koza’s 2,180m rim',
            am: 'ከ2,180 ሜትር የመሎ ኮዛ ጠርዝ ላይ የኦሞ ወንዝ ሸለቆን የማለዳ ውበት መመልከት',
          },
        ],
      },
      {
        dayNumber: 6,
        stageTitle: {
          en: 'Day 6: Sawla → Zala → Maze Valley Wildlife & Savanna Corridor (1,050m)',
          am: 'ቀን 6፦ ከሳውላ → ዛላ → የማዜ ሸለቆ የዱር እንስሳት እና ሳቫና መስመር (1,050 ሜ)',
        },
        overnightBase: {
          en: 'Maze Corridor Camp or Sawla Return (1,050m–1,520m)',
          am: 'የማዜ ካምፕ ወይም ሳውላ መልስ (1,050–1,520 ሜ)',
        },
        destinationSlugs: ['maze-valley-wildlife-corridor-zala'],
        stageDistanceKm: 48.0,
        distanceProvenance: 'corridor_measured',
        targetElevationMeters: 1050,
        estimatedTravelDuration: {
          en: '1.5 hrs 4x4 descent + half-day guided savanna wildlife tracking',
          am: 'የ1.5 ሰዓት የ4x4 ጉዞ እና የግማሽ ቀን የዱር እንስሳት ጉብኝት',
        },
        transportNotes: {
          en: 'Follows GPX corridor sawla-to-maze-savanna-wildlife-corridor (48.0 km).',
          am: 'የsawla-to-maze-savanna-wildlife-corridor የGPX መስመርን ይከተላል (48.0 ኪ.ሜ)።',
        },
        roadAndTrailConditionNote: {
          en: 'Lowland savanna tracks; coordinate park scout permits in advance.',
          am: 'የቆላ ሳቫና መስመር፤ የፓርክ መግቢያ እና የስካውት ፈቃድ አስቀድመው ያዘጋጁ።',
        },
        accommodationRecommendation: {
          en: 'Organized savanna camp or return to Sawla hotel',
          am: 'የተዘጋጀ የሳቫና ካምፕ ወይም ወደ ሳውላ ሆቴል መመለስ',
        },
        relatedBusinessSlugs: [
          'sample-gofa-expeditions-operator',
          'sample-gofa-4x4-overland',
        ],
        activities: [
          {
            en: 'Guided wildlife walk tracking endemic Swayne’s hartebeest and riverine birdlife',
            am: 'ብርቅዬውን የስዌይን ቆርኬ እና የወንዝ ዳርቻ አዕዋፋትን ከስካውት ጋር መመልከት',
          },
        ],
      },
      {
        dayNumber: 7,
        stageTitle: {
          en: 'Day 7: Morning Thermal Springs Walk, Return to Sawla & Onward Gateway Transfer',
          am: 'ቀን 7፦ የማለዳ የፍልውሃ ጉብኝት፣ መልስ ወደ ሳውላ እና የመጨረሻ ሽኝት',
        },
        overnightBase: { en: 'Onward Departure', am: 'የመልስ ጉዞ' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
        stageDistanceKm: 30.0,
        distanceProvenance: 'planning_estimate',
        targetElevationMeters: 1520,
        estimatedTravelDuration: {
          en: 'Morning transfer to Sawla or onward connection toward Arba Minch / Jinka',
          am: 'በማለዳ ወደ ሳውላ መመለስ ወይም ወደ አርባ ምንጭ / ጂንካ መቀጠል',
        },
        transportNotes: {
          en: '4x4 transfer connecting to Arba Minch (AMH), Wolaita Sodo, or Jinka (BCO).',
          am: 'ወደ አርባ ምንጭ (AMH)፣ ወላይታ ሶዶ ወይም ጂንካ (BCO) የ4x4 ትራንስፖርት።',
        },
        roadAndTrailConditionNote: {
          en: 'Allow sufficient buffer time for afternoon domestic flight check-ins at AMH or BCO.',
          am: 'ለአውሮፕላን በረራ ተጨማሪ የመንገድ መጠባበቂያ ጊዜ ይመድቡ።',
        },
        accommodationRecommendation: {
          en: 'Departure day',
          am: 'የመልስ ቀን',
        },
        relatedBusinessSlugs: ['sample-dunguze-weaving-coop'],
        activities: [
          {
            en: 'Final artisan souvenir stop in Sawla before onward departure',
            am: 'ከመነሳትዎ በፊት በሳውላ የመጨረሻ የባህል ስጦታዎች ግብይት',
          },
        ],
      },
    ],
    recommendedSeasons: ['dry_highland_peak', 'green_harvest_shoulder'],
    bestSeasonSummary: {
      en: 'October–February offers the best all-corridor road accessibility across both 2,540m highlands and 1,050m savanna plains.',
      am: 'ከጥቅምት–የካቲት ያለው ወቅት ለ2,540 ሜትር ደጋማ ተራሮችም ሆነ ለ1,050 ሜትር የሳቫና መስመሮች ምቹ የመንገድ ሁኔታ ይሰጣል።',
    },
    safetyAndLogisticsGuidance: {
      en: 'This 7-day circuit spans a 1,490-meter elevation difference (1,050m to 2,540m). Pack both warm highland fleece/rain gear and breathable lowland sun protection, and travel with a high-clearance 4x4 vehicle.',
      am: 'ይህ የ7 ቀናት ጉዞ የ1,490 ሜትር የከፍታ ልዩነት (ከ1,050 ሜ እስከ 2,540 ሜ) ስላለው ለደጋ ብርድም ሆነ ለቆላ ፀሐይ የሚሆን ልብስ ይያዙ፤ በከፍተኛ 4x4 ተሽከርካሪ ይጓዙ።',
    },
    illustrativeDefaultBudget: {
      partySizeBasis: 2,
      comfortTier: 'midrange',
      estimatedPerPersonEtb: 54000,
      estimatedPerPersonUsd: 432,
      illustrativeExchangeRateEtbPerUsd: 125.0,
      exchangeRateConfigDate: '2026-11-26',
      provenanceAndEstimateDisclaimer:
        ILLUSTRATIVE_FX_CONVERSION_CONFIG.disclosure,
    },
  },
]

export interface TripBudgetEstimatorInput {
  durationDays: number
  partySize: number
  comfortTier: 'budget' | 'midrange' | 'premium'
  transportMode: ItineraryTransportMode
  includeLocalGuide: boolean
}

export interface TripBudgetEstimatorBreakdown {
  inputs: TripBudgetEstimatorInput
  exchangeRateProvenance: typeof ILLUSTRATIVE_FX_CONVERSION_CONFIG
  isEstimateOnly: true
  categoriesEtb: {
    accommodationEtb: number
    transportationEtb: number
    foodAndCoffeeEtb: number
    guideAndActivitiesEtb: number
  }
  categoriesUsd: {
    accommodationUsd: number
    transportationUsd: number
    foodAndCoffeeUsd: number
    guideAndActivitiesUsd: number
  }
  totalGroupEtb: number
  totalGroupUsd: number
  perPersonEtb: number
  perPersonUsd: number
}

const DAILY_LODGING_ETB_PER_ROOM: Record<'budget' | 'midrange' | 'premium', number> = {
  budget: 1400,
  midrange: 2800,
  premium: 4800,
}

const DAILY_FOOD_ETB_PER_PERSON: Record<'budget' | 'midrange' | 'premium', number> = {
  budget: 750,
  midrange: 1350,
  premium: 2200,
}

const DAILY_TRANSPORT_ETB_GROUP: Record<ItineraryTransportMode, number> = {
  regional_and_walk: 1600,
  mixed_4x4_and_trek: 5200,
  dedicated_4x4: 8500,
}

const DAILY_GUIDE_AND_PERMITS_ETB_GROUP = 1800

/**
 * Computes transparent, clearly labeled ETB and USD trip budget estimates
 * across Accommodation, Transportation, Food & Coffee, and Tours/Activities.
 * Strictly marks `isEstimateOnly: true` and attaches `ILLUSTRATIVE_FX_CONVERSION_CONFIG`.
 */
export function calculateGofaTripBudget(
  rawInput: Partial<TripBudgetEstimatorInput>,
): TripBudgetEstimatorBreakdown {
  const durationDays = Math.min(Math.max(Math.round(rawInput.durationDays ?? 4), 1), 21)
  const partySize = Math.min(Math.max(Math.round(rawInput.partySize ?? 2), 1), 30)
  const comfortTier = rawInput.comfortTier ?? 'midrange'
  const transportMode = rawInput.transportMode ?? 'mixed_4x4_and_trek'
  const includeLocalGuide = rawInput.includeLocalGuide ?? true

  const nights = Math.max(1, durationDays - 1)
  const roomsNeeded = Math.max(1, Math.ceil(partySize / 2))

  const accommodationEtb =
    nights * roomsNeeded * DAILY_LODGING_ETB_PER_ROOM[comfortTier]
  const transportationEtb =
    durationDays * DAILY_TRANSPORT_ETB_GROUP[transportMode]
  const foodAndCoffeeEtb =
    durationDays * partySize * DAILY_FOOD_ETB_PER_PERSON[comfortTier]
  const guideAndActivitiesEtb = includeLocalGuide
    ? durationDays * DAILY_GUIDE_AND_PERMITS_ETB_GROUP
    : durationDays * 400 * partySize

  const totalGroupEtb =
    accommodationEtb +
    transportationEtb +
    foodAndCoffeeEtb +
    guideAndActivitiesEtb

  const fx = ILLUSTRATIVE_FX_CONVERSION_CONFIG.etbPerUsd
  const toUsd = (etb: number) => Math.round((etb / fx) * 100) / 100

  const accommodationUsd = toUsd(accommodationEtb)
  const transportationUsd = toUsd(transportationEtb)
  const foodAndCoffeeUsd = toUsd(foodAndCoffeeEtb)
  const guideAndActivitiesUsd = toUsd(guideAndActivitiesEtb)

  const totalGroupUsd = toUsd(totalGroupEtb)
  const perPersonEtb = Math.round(totalGroupEtb / partySize)
  const perPersonUsd = toUsd(perPersonEtb)

  return {
    inputs: {
      durationDays,
      partySize,
      comfortTier,
      transportMode,
      includeLocalGuide,
    },
    exchangeRateProvenance: ILLUSTRATIVE_FX_CONVERSION_CONFIG,
    isEstimateOnly: true,
    categoriesEtb: {
      accommodationEtb,
      transportationEtb,
      foodAndCoffeeEtb,
      guideAndActivitiesEtb,
    },
    categoriesUsd: {
      accommodationUsd,
      transportationUsd,
      foodAndCoffeeUsd,
      guideAndActivitiesUsd,
    },
    totalGroupEtb,
    totalGroupUsd,
    perPersonEtb,
    perPersonUsd,
  }
}

export function getItineraryBySlug(
  slug: string,
): GofaCuratedItinerary | undefined {
  return GOFA_CURATED_ITINERARIES.find((it) => it.slug === slug)
}

export const GOFA_ITINERARIES = GOFA_CURATED_ITINERARIES
