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
    en: 'Example exchange rate set by hand on 26 November 2026: 1 USD = 125.00 ETB. All ETB and USD amounts below are rough planning estimates, not prices from any hotel, guide or driver.',
    am: 'በእጅ የተቀመጠ የምሳሌ ምንዛሬ ተመን፣ ኅዳር 26 ቀን 2026 (እ.ኤ.አ.)፦ 1 USD = 125.00 ETB። ከታች ያሉት የብርና የዶላር መጠኖች ለእቅድ የሚሆኑ ግምቶች ብቻ ናቸው፤ ከሆቴል፣ ከአስጎብኚ ወይም ከሹፌር የተገኙ ዋጋዎች አይደሉም።',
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
      en: 'Short rains, March to May',
      am: 'የበልግ ዝናብ፣ ከመጋቢት እስከ ግንቦት',
    },
    weatherAndTerrainSummary: {
      en: 'Short spring rains turn the hills and terraces green. Expect showers on some afternoons.',
      am: 'የበልግ ዝናብ ኮረብታዎቹንና እርከኖቹን አረንጓዴ ያደርጋል። አንዳንድ ከሰዓቶች ዝናብ ሊኖር ይችላል።',
    },
    roadAnd4x4Advisory: {
      en: 'Rain can make dirt roads slippery in the afternoon, so plan longer drives for the morning.',
      am: 'ዝናብ ከሰዓት በኋላ የአፈር መንገዶችን ሊያዳልጥ ስለሚችል ረጅም ጉዞዎችን ለጠዋት ያቅዱ።',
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
      en: 'Some dirt roads need an experienced local driver and a four-wheel-drive vehicle in the rains. Ask in Sawla about road conditions before you leave.',
      am: 'በዝናብ ወቅት አንዳንድ የአፈር መንገዶች ልምድ ያለው የአካባቢ ሹፌርና ባለ አራት እግር ተሽከርካሪ ይጠይቃሉ። ከመነሳትዎ በፊት ስለ መንገዱ ሁኔታ በሳውላ ይጠይቁ።',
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
      en: 'From Arba Minch airport to Sawla',
      am: 'ከአርባ ምንጭ አውሮፕላን ማረፊያ ወደ ሳውላ',
    },
    transportModeLabel: {
      en: 'Fly to Arba Minch, then go on by car or minibus',
      am: 'ወደ አርባ ምንጭ በአውሮፕላን፣ ከዚያም በመኪና ወይም በሚኒባስ',
    },
    logisticsAdvisory: {
      en: 'The usual way in for visitors flying from Addis Ababa. Ask locally how long the road to Sawla takes.',
      am: 'ከአዲስ አበባ በአውሮፕላን ለሚመጡ ጎብኚዎች የተለመደው መግቢያ። ወደ ሳውላ ያለው መንገድ ምን ያህል ጊዜ እንደሚወስድ በአካባቢው ይጠይቁ።',
    },
  },
  {
    id: 'wolaita-sodo-to-sawla',
    originName: {
      en: 'From Wolaita Sodo to Sawla by road',
      am: 'ከወላይታ ሶዶ ወደ ሳውላ በመንገድ',
    },
    transportModeLabel: {
      en: 'By car or long-distance bus from Addis Ababa, Hawassa or Sodo',
      am: 'ከአዲስ አበባ፣ ከሀዋሳ ወይም ከሶዶ በመኪና ወይም በአገር አቋራጭ አውቶቡስ',
    },
    logisticsAdvisory: {
      en: 'The road route from the north, arriving in Sawla.',
      am: 'ከሰሜን በኩል ሳውላ የሚደርሰው የመንገድ መስመር።',
    },
  },
  {
    id: 'jinka-to-sawla-maze',
    originName: {
      en: 'From Jinka airport to Maze and Sawla',
      am: 'ከጂንካ አውሮፕላን ማረፊያ ወደ ማዜና ሳውላ',
    },
    transportModeLabel: {
      en: 'By four-wheel-drive car from South Omo',
      am: 'ከደቡብ ኦሞ በባለ አራት እግር መኪና',
    },
    logisticsAdvisory: {
      en: 'For visitors who are also visiting South Omo. Ask a local operator whether the road is open before you plan it.',
      am: 'ደቡብ ኦሞንም ለሚጎበኙ ጎብኚዎች። ከማቀድዎ በፊት መንገዱ ክፍት መሆኑን የአካባቢ አስጎብኚ ድርጅት ይጠይቁ።',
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
          en: 'Day 1 · Sawla town and a coffee ceremony',
          am: 'ቀን 1 · የሳውላ ከተማና የቡና ሥነ ሥርዓት',
        },
        overnightBase: { en: 'Sawla Town', am: 'ሳውላ ከተማ' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
        roadAndTrailConditionNote: {
          en: 'Check which streets are open and ask before photographing market stalls.',
          am: 'የትኞቹ መንገዶች ክፍት እንደሆኑ ይጠይቁ። ገበያ ውስጥ ፎቶ ከማንሳትዎ በፊት ፈቃድ ያግኙ።',
        },
        accommodationRecommendation: {
          en: 'A hotel in Sawla town',
          am: 'በሳውላ ከተማ ያለ ሆቴል',
        },
        relatedBusinessSlugs: [
          'sample-sawla-gateway-hotel',
          'sample-sawla-cultural-kitchen',
          'sample-dunguze-weaving-coop',
        ],
        activities: [
          {
            en: 'Walk around Sawla town and its market. Ask locally which day the market is busiest.',
            am: 'በሳውላ ከተማና በገበያው ይዘዋወሩ። ገበያው በየትኛው ቀን እንደሚደምቅ በአካባቢው ይጠይቁ።',
          },
          {
            en: 'Ask your host or guide about joining a coffee ceremony',
            am: 'በቡና ሥነ ሥርዓት ስለመሳተፍ አስተናጋጅዎን ወይም አስጎብኚዎን ይጠይቁ',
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
            en: 'Look out over Sawla and the hills around it',
            am: 'ሳውላንና ዙሪያውን ያሉ ኮረብታዎች ይመልከቱ',
          },
        ],
      },
    ],
    recommendedSeasons: ['dry_highland_peak', 'green_harvest_shoulder'],
    bestSeasonSummary: {
      en: 'October to May is usually drier, which makes walking easier.',
      am: 'ከጥቅምት እስከ ግንቦት ብዙ ጊዜ ደረቅ ስለሆነ የእግር ጉዞ ይቀላል።',
    },
    safetyAndLogisticsGuidance: {
      en: 'Visit heritage sites with a local guide, and ask before you photograph people.',
      am: 'ታሪካዊ ስፍራዎችን ከአካባቢ አስጎብኚ ጋር ይጎብኙ፤ ሰዎችን ፎቶ ከማንሳትዎ በፊት ይጠይቁ።',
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
          en: 'Gravel and mountain roads. Bring warm layers for the hills.',
          am: 'የጠጠርና የተራራ መንገዶች። ለደጋው ሙቀት የሚሰጡ ተደራራቢ ልብሶች ይያዙ።',
        },
        accommodationRecommendation: {
          en: 'A hotel in Sawla town',
          am: 'በሳውላ ከተማ ያለ ሆቴል',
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
          en: 'Day 2 · Sawla to Bulki',
          am: 'ቀን 2 · ከሳውላ ወደ ቡልቂ',
        },
        overnightBase: {
          en: 'Bulki',
          am: 'ቡልቂ',
        },
        destinationSlugs: ['bulki-and-gezei-gofa-cloud-ridges'],
        roadAndTrailConditionNote: {
          en: 'Check conditions in Geze Gofa before leaving town for a walk.',
          am: 'ለእግር ጉዞ ከከተማ ከመውጣትዎ በፊት የገዜ ጎፋን የመንገድ ሁኔታ ያረጋግጡ።',
        },
        accommodationRecommendation: {
          en: 'A guesthouse in Bulki',
          am: 'በቡልቂ ያለ የእንግዳ ማረፊያ',
        },
        relatedBusinessSlugs: [
          'sample-bulki-highland-guesthouse',
          'sample-dunguze-weaving-coop',
        ],
        activities: [
          {
            en: 'Walk with a local guide among the farms and bamboo around Bulki',
            am: 'በቡልቂ ዙሪያ ባሉ እርሻዎችና የቀርከሃ ቦታዎች ከአካባቢ አስጎብኚ ጋር በእግር ይጓዙ',
          },
          {
            en: 'Ask your guide which craft workshops or farms welcome visitors',
            am: 'የትኞቹ የእጅ ሥራ ቦታዎች ወይም እርሻዎች ጎብኚዎችን እንደሚቀበሉ አስጎብኚዎን ይጠይቁ',
          },
        ],
      },
      {
        dayNumber: 3,
        stageTitle: {
          en: 'Day 3 · Bulki to Oyda',
          am: 'ቀን 3 · ከቡልቂ ወደ ኦይዳ',
        },
        overnightBase: {
          en: 'Oyda or Bulki',
          am: 'ኦይዳ ወይም ቡልቂ',
        },
        destinationSlugs: ['oyda-cultural-villages-and-terraces'],
        roadAndTrailConditionNote: {
          en: 'Footpaths between terraced fields. Wear shoes with a good grip.',
          am: 'በእርከን ማሳዎች መካከል ያሉ የእግር መንገዶች። የማያዳልጥ ጫማ ያድርጉ።',
        },
        accommodationRecommendation: {
          en: 'A guesthouse in Bulki, or back to Sawla',
          am: 'በቡልቂ ያለ የእንግዳ ማረፊያ፣ ወይም ወደ ሳውላ መመለስ',
        },
        relatedBusinessSlugs: ['sample-oyda-buna-house'],
        activities: [
          {
            en: 'Visit an Oyda village with a host you have arranged in advance',
            am: 'አስቀድመው ካዘጋጁት አስተናጋጅ ጋር የኦይዳ መንደርን ይጎብኙ',
          },
        ],
      },
      {
        dayNumber: 4,
        stageTitle: {
          en: 'Day 4 · Back to Sawla',
          am: 'ቀን 4 · ወደ ሳውላ መመለስ',
        },
        overnightBase: { en: 'Sawla', am: 'ሳውላ' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
        roadAndTrailConditionNote: {
          en: 'A long downhill drive. Allow extra time in the rainy months.',
          am: 'ረጅም ቁልቁለት መንገድ። በዝናብ ወራት ተጨማሪ ጊዜ ይመድቡ።',
        },
        accommodationRecommendation: {
          en: 'Travel on to Arba Minch, Wolaita Sodo or Jinka',
          am: 'ወደ አርባ ምንጭ፣ ወላይታ ሶዶ ወይም ጂንካ ጉዞ መቀጠል',
        },
        relatedBusinessSlugs: ['sample-sawla-cultural-kitchen'],
        activities: [
          {
            en: 'Buy local goods at the Sawla market before you leave',
            am: 'ከመነሳትዎ በፊት በሳውላ ገበያ የአካባቢ ምርቶችን ይግዙ',
          },
        ],
      },
    ],
    recommendedSeasons: ['dry_highland_peak', 'green_harvest_shoulder'],
    bestSeasonSummary: {
      en: 'October to February is drier for walking. March to May is greener, with some rain.',
      am: 'ከጥቅምት እስከ የካቲት ለእግር ጉዞ ደረቅ ነው። ከመጋቢት እስከ ግንቦት የበለጠ አረንጓዴ ሲሆን አንዳንድ ዝናብ አለ።',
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
          en: 'Day 1 · Arrive in Sawla',
          am: 'ቀን 1 · ሳውላ መድረስ',
        },
        overnightBase: { en: 'Sawla', am: 'ሳውላ' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
        roadAndTrailConditionNote: {
          en: 'In Sawla, arrange fuel, drinking water and a guide for the days ahead.',
          am: 'በሳውላ ለሚቀጥሉት ቀናት ነዳጅ፣ የመጠጥ ውሃና አስጎብኚ ያዘጋጁ።',
        },
        accommodationRecommendation: {
          en: 'A hotel in Sawla town',
          am: 'በሳውላ ከተማ ያለ ሆቴል',
        },
        relatedBusinessSlugs: [
          'sample-sawla-gateway-hotel',
          'sample-gofa-expeditions-operator',
        ],
        activities: [
          {
            en: 'Meet your driver and guide, and walk around Sawla town',
            am: 'ከሹፌርዎና ከአስጎብኚዎ ጋር ይገናኙ፤ በሳውላ ከተማ ይዘዋወሩ',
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
          en: 'A guesthouse in Bulki',
          am: 'በቡልቂ ያለ የእንግዳ ማረፊያ',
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
          en: 'Day 3 · Oyda, then back to Sawla',
          am: 'ቀን 3 · ኦይዳ፣ ከዚያም ወደ ሳውላ መመለስ',
        },
        overnightBase: { en: 'Sawla', am: 'ሳውላ' },
        destinationSlugs: ['oyda-cultural-villages-and-terraces'],
        roadAndTrailConditionNote: {
          en: 'Village footpaths, then a downhill drive.',
          am: 'የመንደር የእግር መንገዶች፣ ከዚያም ቁልቁለት የመኪና መንገድ።',
        },
        accommodationRecommendation: {
          en: 'Sawla town hotel',
          am: 'የሳውላ ከተማ ሆቴል',
        },
        relatedBusinessSlugs: ['sample-oyda-buna-house'],
        activities: [
          {
            en: 'Walk through Oyda’s terraced fields with a local guide',
            am: 'ከአካባቢ አስጎብኚ ጋር በኦይዳ የእርከን ማሳዎች ውስጥ ይጓዙ',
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
          en: 'Laha, Melo Koza',
          am: 'ላሃ፣ መሎ ኮዛ',
        },
        destinationSlugs: ['melo-koza-omo-gorge-escarpment'],
        roadAndTrailConditionNote: {
          en: 'A long road to the far side of the zone. You need a four-wheel-drive vehicle with good clearance.',
          am: 'ወደ ዞኑ ሩቅ ክፍል የሚወስድ ረጅም መንገድ። ከፍ ያለ ባለ አራት እግር ተሽከርካሪ ያስፈልጋል።',
        },
        accommodationRecommendation: {
          en: 'A local guesthouse in Laha, booked through a tour operator',
          am: 'በአስጎብኚ ድርጅት በኩል የሚያዝ በላሃ ያለ የእንግዳ ማረፊያ',
        },
        relatedBusinessSlugs: ['sample-gofa-4x4-overland'],
        activities: [
          {
            en: 'Walk in the Melo Koza countryside with a local guide',
            am: 'ከአካባቢ አስጎብኚ ጋር በመሎ ኮዛ ገጠር ይጓዙ',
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
          en: 'Leave Laha by mid-morning so you finish the drive in daylight.',
          am: 'ጉዞውን በቀን ብርሃን እንዲጨርሱ ከላሃ እስከ ረፋድ ይነሱ።',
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
          en: 'Day 6 · Sawla to Maze National Park',
          am: 'ቀን 6 · ከሳውላ ወደ ማዜ ብሔራዊ ፓርክ',
        },
        overnightBase: {
          en: 'Near Maze, or back in Sawla',
          am: 'በማዜ አቅራቢያ፣ ወይም ወደ ሳውላ መመለስ',
        },
        destinationSlugs: ['maze-valley-wildlife-corridor-zala'],
        roadAndTrailConditionNote: {
          en: 'Lowland dirt roads. Ask park staff about entry and a scout before you go.',
          am: 'የቆላ የአፈር መንገዶች። ከመሄድዎ በፊት ስለ መግቢያና ስለ ስካውት የፓርኩን ሠራተኞች ይጠይቁ።',
        },
        accommodationRecommendation: {
          en: 'A camp the park allows, or back to a hotel in Sawla',
          am: 'ፓርኩ የሚፈቅደው ካምፕ፣ ወይም ወደ ሳውላ ሆቴል መመለስ',
        },
        relatedBusinessSlugs: [
          'sample-gofa-expeditions-operator',
          'sample-gofa-4x4-overland',
        ],
        activities: [
          {
            en: 'Look for Swayne’s hartebeest and birds with a park scout',
            am: 'ከፓርኩ ስካውት ጋር የስዌይን ቆርኬንና ወፎችን ይመልከቱ',
          },
        ],
      },
      {
        dayNumber: 7,
        stageTitle: {
          en: 'Day 7 · Back to Sawla and on your way',
          am: 'ቀን 7 · ወደ ሳውላ መመለስና ጉዞ መቀጠል',
        },
        overnightBase: { en: 'Onward Departure', am: 'የመልስ ጉዞ' },
        destinationSlugs: ['sawla-highland-skyline-and-market'],
        roadAndTrailConditionNote: {
          en: 'If you are flying out of Arba Minch or Jinka, leave plenty of time for the road.',
          am: 'ከአርባ ምንጭ ወይም ከጂንካ የሚበሩ ከሆነ ለመንገዱ በቂ ጊዜ ይተዉ።',
        },
        accommodationRecommendation: {
          en: 'Departure day',
          am: 'የመልስ ቀን',
        },
        relatedBusinessSlugs: ['sample-dunguze-weaving-coop'],
        activities: [
          {
            en: 'A last stop at the Sawla market before you leave',
            am: 'ከመነሳትዎ በፊት በሳውላ ገበያ የመጨረሻ ጉብኝት',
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
