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

export interface ItineraryDailyStage {
  dayNumber: number
  stageTitle: LocalizedText
  overnightBase: LocalizedText
  destinationSlugs: string[]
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
  destinationSlugs: string[]
  relatedBusinessSlugs: string[]
  linkedTrailCorridorSlugs: string[]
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

export const PLANNER_CAUTIONS = {
  seasonal_guide: {
    en: 'These seasonal windows are approximate. Check local weather and road conditions before leaving.',
    am: 'የወቅቶቹ የጊዜ ክልል ግምታዊ ነው። ከመነሳትዎ በፊት የአካባቢውን የአየርና የመንገድ ሁኔታ ያረጋግጡ።',
  },
  gateway_corridor: {
    en: 'This is a possible route. Confirm transport availability and road conditions locally before leaving.',
    am: 'ይህ ለጉዞ ዕቅድ የቀረበ አማራጭ መንገድ ነው። ከመነሳትዎ በፊት የትራንስፖርት አገልግሎት መኖሩንና የመንገዱን ሁኔታ በአካባቢው ያረጋግጡ።',
  },
}

export const GOFA_SEASONAL_GUIDES: SeasonalPlanningGuide[] = [
  {
    key: 'dry_highland_peak',
    monthsLabel: { en: 'October – February', am: 'ጥቅምት – የካቲት' },
    title: {
      en: 'Dry season in the highlands',
      am: 'የበጋ ወቅት በደጋማ አካባቢዎች',
    },
    weatherAndTerrainSummary: {
      en: 'For walks in the highlands, ask a local guide about visibility and conditions on the day.',
      am: 'በደጋማ አካባቢ ለእግር ጉዞ ከመነሳትዎ በፊት ስለ ዕለቱ የአየር ሁኔታ የአካባቢውን አስጎብኚ ይጠይቁ።',
    },
    roadAnd4x4Advisory: {
      en: 'Check the road condition and vehicle requirements before leaving Sawla.',
      am: 'ከሳውላ ከመነሳትዎ በፊት የመንገዱን ሁኔታና ተስማሚውን የተሽከርካሪ ዓይነት ያረጋግጡ።',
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
      en: 'Kiremt rains and highland mist',
      am: 'የክረምት ዝናብና ጭጋግ በደጋማ አካባቢዎች',
    },
    weatherAndTerrainSummary: {
      en: 'Heavy rain and dense mist can reduce visibility in the highlands around Bulki and Melo Koza.',
      am: 'በቡልቂና በመሎ ኮዛ ደጋማ አካባቢዎች ከባድ ዝናብና ጥቅጥቅ ያለ ጭጋግ እይታን ሊጋርዱ ይችላሉ።',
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
      en: 'Two days in Sawla and an introduction to Gofa history',
      am: 'የሁለት ቀናት የሳውላ ጉብኝትና ከጎፋ ታሪክ ጋር ትውውቅ',
    },
    tagline: {
      en: 'Start with the town, then explore the stories behind the Gofa kingdom.',
      am: 'በሳውላ ከተማ ጉብኝት ጀምረው የጎፋን መንግሥት ታሪክ ይተዋወቁ።',
    },
    summary: {
      en: 'Ask about market days and arrange a local history talk. Check which heritage sites welcome visitors before making plans.',
      am: 'የገበያ ቀናትን ይጠይቁ። ከአካባቢው ታሪክ አዋቂዎች ጋር ለመወያየት ቀጠሮ ይያዙ። ለጉብኝት ክፍት የሆኑ የቅርስ ቦታዎችን አስቀድመው ያረጋግጡ።',
    },
    startHub: { en: 'Sawla', am: 'ሳውላ' },
    endHub: { en: 'Sawla', am: 'ሳውላ' },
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
    linkedTrailCorridorSlugs: [],
    dailyStages: [
      {
        dayNumber: 1,
        stageTitle: {
          en: 'Day 1: Sawla Highland Skyline, Dunguze Looms & Traditional Buna Ceremony',
          am: 'ቀን 1፦ የሳውላ ከተማ እይታ፣ የዱንጉዜ ሽመና እና ባህላዊ የቡና ሥነ-ሥርዓት',
        },
        overnightBase: { en: 'Sawla Town', am: 'ሳውላ ከተማ' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
        roadAndTrailConditionNote: {
          en: 'Check which streets are open and ask before photographing market stalls.',
          am: 'የትኞቹ መንገዶች ክፍት እንደሆኑ ይጠይቁ። ገበያ ውስጥ ፎቶ ከማንሳትዎ በፊት ፈቃድ ያግኙ።',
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
          en: 'Day 2 · The history of the Gofa kingdom',
          am: 'ቀን 2፦ የጎፋ መንግሥት ታሪክ',
        },
        overnightBase: { en: 'Sawla or Onward Departure', am: 'ሳውላ ወይም የመልስ ጉዞ' },
        destinationSlugs: ['ancient-gofa-royal-hilltop-heritage'],
        roadAndTrailConditionNote: {
          en: 'Confirm access with the community before visiting any heritage site.',
          am: 'ወደ ቅርስ ስፍራ ከመሄድዎ በፊት ከአካባቢው ማኅበረሰብ ፈቃድ ያግኙ።',
        },
        accommodationRecommendation: {
          en: 'Sawla town hotel or onward transfer',
          am: 'የሳውላ ከተማ ሆቴል ወይም የመልስ ጉዞ',
        },
        relatedBusinessSlugs: ['sample-demba-gofa-heritage-guide'],
        activities: [
          {
            en: 'Ask a local historian about the royal court at Lote',
            am: 'ስለ ሎቴ የንጉሥ መቀመጫ የአካባቢውን ታሪክ አዋቂ ይጠይቁ',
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
      en: 'Four days in Sawla, Bulki and Oyda',
      am: 'ሳውላ፣ ቡልቂና ኦይዳ በአራት ቀናት',
    },
    tagline: {
      en: 'Explore local markets and learn about the languages of Gofa and Oyda.',
      am: 'የአካባቢውን ገበያዎች ይጎብኙ፣ ስለ ጎፋና ኦይዳ ቋንቋዎች ይወቁ።',
    },
    summary: {
      en: 'Use Sawla as a starting point. Ask about activities in Bulki and arrange a visit with an Oyda host before travelling.',
      am: 'ከሳውላ ጉዞዎን ይጀምሩ። በቡልቂ ስለሚገኙ የጉብኝት አማራጮች ይጠይቁ፤ ወደ ኦይዳ ከመሄድዎ በፊት ከአስተናጋጅዎ ጋር ይነጋገሩ።',
    },
    startHub: { en: 'Sawla', am: 'ሳውላ' },
    endHub: { en: 'Sawla', am: 'ሳውላ' },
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
    dailyStages: [
      {
        dayNumber: 1,
        stageTitle: {
          en: 'Day 1 · Sawla and Gofa heritage',
          am: 'ቀን 1፦ ሳውላና የጎፋ ቅርስ',
        },
        overnightBase: { en: 'Sawla Town', am: 'ሳውላ ከተማ' },
        destinationSlugs: [
          'sawla-highland-skyline-and-market',
          'ancient-gofa-royal-hilltop-heritage',
        ],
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
            en: 'Meet a local guide in Sawla to discuss Gofa history and possible visits.',
            am: 'በሳውላ ከአካባቢው አስጎብኚ ጋር ስለ ጎፋ ታሪክና ሊጎበኙ ስለሚችሉ ቦታዎች ይወያዩ።',
          },
        ],
      },
      {
        dayNumber: 2,
        stageTitle: {
          en: 'Day 2: Sawla → Bulki (Gezei Gofa) Cloud Forest Corridor',
          am: 'ቀን 2፦ ከሳውላ → ቡልቂ (ገዜ ጎፋ) ጭጋጋማ ደን መስመር',
        },
        overnightBase: {
          en: 'Bulki Highland Town',
          am: 'ቡልቂ ደጋማ ከተማ',
        },
        destinationSlugs: ['bulki-and-gezei-gofa-cloud-ridges'],
        roadAndTrailConditionNote: {
          en: 'Check conditions in Geze Gofa before leaving town for a walk.',
          am: 'ለእግር ጉዞ ከከተማ ከመውጣትዎ በፊት የገዜ ጎፋን የመንገድ ሁኔታ ያረጋግጡ።',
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
          en: 'Oyda / Bulki Highland Base',
          am: 'ኦይዳ / ቡልቂ ማረፊያ',
        },
        destinationSlugs: ['oyda-cultural-villages-and-terraces'],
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
      en: 'Confirm transport and local access for each day. Carry warm clothing and rain protection.',
      am: 'የእያንዳንዱን ቀን የመጓጓዣና የመግቢያ ሁኔታ ያረጋግጡ። የብርድና የዝናብ መከላከያ ይያዙ።',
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
      en: 'A week in Gofa, from Sawla to Maze National Park',
      am: 'ከሳውላ እስከ ማዜ ብሔራዊ ፓርክ የአንድ ሳምንት ጉዞ',
    },
    tagline: {
      en: 'Mix town visits with time in the countryside and a possible park visit.',
      am: 'የከተማና የገጠር ጉብኝትን ከፓርክ ጉብኝት ጋር ያቀናጁ።',
    },
    summary: {
      en: 'Explore Sawla, Bulki, Oyda and Melo Koza. Ask park staff about entry and wildlife viewing at Maze. Leave room to change the order of stops.',
      am: 'ሳውላን፣ ቡልቂን፣ ኦይዳንና መሎ ኮዛን ይተዋወቁ። ስለ ማዜ መግቢያና የዱር እንስሳት እይታ የፓርኩን ሠራተኞች ይጠይቁ። እንደ ሁኔታው የጉብኝቱን ቅደም ተከተል ያስተካክሉ።',
    },
    startHub: { en: 'Sawla', am: 'ሳውላ' },
    endHub: { en: 'Sawla', am: 'ሳውላ' },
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
    dailyStages: [
      {
        dayNumber: 1,
        stageTitle: {
          en: 'Day 1: Arrival in Sawla & Highland Market Cultural Immersion',
          am: 'ቀን 1፦ በሳውላ መድረስ እና የከተማው ባህላዊ ገበያ ጉብኝት',
        },
        overnightBase: { en: 'Sawla', am: 'ሳውላ' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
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
          en: 'Day 2 · Gofa history and Bulki',
          am: 'ቀን 2፦ የጎፋ ታሪክና ቡልቂ',
        },
        overnightBase: { en: 'Bulki', am: 'ቡልቂ' },
        destinationSlugs: [
          'ancient-gofa-royal-hilltop-heritage',
          'bulki-and-gezei-gofa-cloud-ridges',
        ],
        roadAndTrailConditionNote: {
          en: 'Check the road to Bulki with a local driver.',
          am: 'ስለ ቡልቂ መንገድ ሁኔታ የአካባቢውን አሽከርካሪ ይጠይቁ።',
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
            en: 'Ask a guide about Gofa history before continuing to Bulki.',
            am: 'ወደ ቡልቂ ከመቀጠልዎ በፊት ስለ ጎፋ ታሪክ አስጎብኚዎን ይጠይቁ።',
          },
        ],
      },
      {
        dayNumber: 3,
        stageTitle: {
          en: 'Day 3: Bulki → Oyda Terraced Villages Cultural Walk & Return to Sawla',
          am: 'ቀን 3፦ ከቡልቂ → የኦይዳ ባህላዊ የእርከን መንደሮች ጉብኝት እና መልስ ወደ ሳውላ',
        },
        overnightBase: { en: 'Sawla', am: 'ሳውላ' },
        destinationSlugs: ['oyda-cultural-villages-and-terraces'],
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
          en: 'Day 4 · Explore Melo Koza',
          am: 'ቀን 4፦ የመሎ ኮዛ ጉብኝት',
        },
        overnightBase: {
          en: 'Laha / Melo Koza Highland Base',
          am: 'ላሃ / መሎ ኮዛ ማረፊያ',
        },
        destinationSlugs: ['melo-koza-omo-gorge-escarpment'],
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
          en: 'Day 5 · Toba and the return to Sawla',
          am: 'ቀን 5፦ ቶባን ጎብኝቶ ወደ ሳውላ መመለስ',
        },
        overnightBase: { en: 'Sawla', am: 'ሳውላ' },
        destinationSlugs: [
          'melo-koza-omo-gorge-escarpment',
          'sawla-highland-skyline-and-market',
        ],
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
            en: 'Ask about access to the twin waterfall in Toba.',
            am: 'የቶባን መንታ ፏፏቴ መጎብኘት እንደሚቻል ይጠይቁ።',
          },
        ],
      },
      {
        dayNumber: 6,
        stageTitle: {
          en: 'Day 6: Sawla → Zala → Maze Valley Wildlife & Savanna Corridor',
          am: 'ቀን 6፦ ከሳውላ → ዛላ → የማዜ ሸለቆ የዱር እንስሳት እና ሳቫና መስመር',
        },
        overnightBase: {
          en: 'Maze Corridor Camp or Sawla Return',
          am: 'የማዜ ካምፕ ወይም ሳውላ መልስ',
        },
        destinationSlugs: ['maze-valley-wildlife-corridor-zala'],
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
      en: 'Check the latest forecast and road conditions for every stop before finalising the dates.',
      am: 'የጉዞ ቀን ከመወሰንዎ በፊት የየአካባቢውን የአየር ትንበያና የመንገድ ሁኔታ ያረጋግጡ።',
    },
    safetyAndLogisticsGuidance: {
      en: 'Pack layers for different climates and confirm the vehicle needed with a local operator.',
      am: 'ለተለያየ የአየር ሁኔታ የሚሆን ልብስ ይያዙ። ተስማሚ መጓጓዣን ከአካባቢው አገልግሎት ሰጪ ጋር ያረጋግጡ።',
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
