import type { AppLocale } from '@/i18n/routing'

export type CategorySlug =
  | 'nature'
  | 'culture'
  | 'history'
  | 'adventure'
  | 'experiences'

export interface BilingualText {
  en: string
  am: string
}

export interface GofaCategory {
  slug: CategorySlug
  title: BilingualText
  subtitle: BilingualText
  description: BilingualText
  accentColor: string
  highlightStat: BilingualText
}

export interface GofaDestination {
  slug: string
  category: CategorySlug
  woreda: BilingualText
  title: BilingualText
  tagline: BilingualText
  summary: BilingualText
  story: BilingualText[]
  elevationMeters: number
  distanceFromSawlaKm: number
  bestSeason: BilingualText
  travelTime: BilingualText
  difficulty: BilingualText
  coordinates: {
    lat: number
    lng: number
  }
  highlights: BilingualText[]
  activities: BilingualText[]
  practicalTips: BilingualText[]
  heroGradient: string
  featured: boolean
}

export const GOFA_CATEGORIES: GofaCategory[] = [
  {
    slug: 'nature',
    title: {
      en: 'Nature & Highlands',
      am: 'ተፈጥሮ እና ደጋማ አካባቢዎች',
    },
    subtitle: {
      en: 'Cloud forests, bamboo ridges, and Maze-bordering river valleys',
      am: 'የደመና ደኖች፣ የቀርከሃ ተራሮች እና የማዜ ወንዝ ሸለቆዎች',
    },
    description: {
      en: 'Gofa Zone rises from lush river gorges at 900 meters to misty afro-montane ridges above 2,800 meters across Gezei Gofa, Melo Koza, and Oyda.',
      am: 'የጎፋ ዞን ከ900 ሜትር የወንዝ ሸለቆዎች ተነስቶ በገዜ ጎፋ፣ መሎ ኮዛ እና ኦይዳ ከ2,800 ሜትር በላይ እስከሚደርሱ ጭጋጋማ ተራሮች ይዘረጋል።',
    },
    accentColor: '#1B5E3F',
    highlightStat: {
      en: '900m – 2,850m Elevation Range',
      am: 'ከ900 – 2,850 ሜትር ከፍታ',
    },
  },
  {
    slug: 'culture',
    title: {
      en: 'Living Culture',
      am: 'ሕያው ባህል',
    },
    subtitle: {
      en: 'Gofa & Oyda polyphonic music, woven textiles, and Gazze celebrations',
      am: 'የጎፋ እና ኦይዳ ባህላዊ ሙዚቃ፣ የጥበብ አልባሳት እና የጋዜ በዓላት',
    },
    description: {
      en: 'Experience daily cultural life in Sawla, Bulki, and Laska—from colorful cotton Dunguze weaving and bamboo architecture to vibrant seasonal ceremonies.',
      am: 'በሳውላ፣ ቡልቂ እና ላስካ የዕለት ተዕለት ባህላዊ ሕይወትን፣ የዱንጉዜ ጥበብ አልባሳትን፣ የቀርከሃ ስነ-ሕንፃን እና ደማቅ ባህላዊ በዓላትን ይጎብኙ።',
    },
    accentColor: '#B45309',
    highlightStat: {
      en: '7 Woredas & 2 City Administrations',
      am: '7 ወረዳዎች እና 2 የከተማ አስተዳደሮች',
    },
  },
  {
    slug: 'history',
    title: {
      en: 'Historical Heritage',
      am: 'ታሪካዊ ቅርሶች',
    },
    subtitle: {
      en: 'Royal hilltop compounds, sacred groves, and ancient trade paths',
      am: 'የቀድሞ ነገሥታት መቀመጫዎች፣ ጥንታዊ ደኖች እና የንግድ መስመሮች',
    },
    description: {
      en: 'Trace the history of the former Gofa Kingdom across hilltop defensive trenches, royal assembly grounds, and centuries-old megalithic markers.',
      am: 'የቀድሞውን የጎፋ መንግሥት ታሪክ በተራራ ላይ በተገነቡ ምሽጎች፣ የሸንጎ አደባባዮች እና ጥንታዊ የድንጋይ ምልክቶች ይመርምሩ።',
    },
    accentColor: '#7C2D12',
    highlightStat: {
      en: 'Centuries of Highland Sovereignty',
      am: 'የብዙ መቶ ዓመታት ታሪካዊ ቅርስ',
    },
  },
  {
    slug: 'adventure',
    title: {
      en: 'Trekking & Adventure',
      am: 'የእግር ጉዞ እና ጀብዱ',
    },
    subtitle: {
      en: 'Multi-day escarpment trails, waterfall descents, and 4x4 circuits',
      am: 'የተራራ የእግር ጉዞ መስመሮች፣ ፏፏቴዎች እና የ4x4 ጉዞዎች',
    },
    description: {
      en: 'Hike scenic ridgelines linking Sawla to Bulki and Oyda, or traverse the dramatic western escarpment toward the Omo River gorge.',
      am: 'ሳውላን ከቡልቂ እና ኦይዳ ጋር የሚያገናኙ የተራራ መስመሮችን በእግር ይጓዙ፤ ወይም ወደ ኦሞ ወንዝ ሸለቆ የሚወርዱ አስደናቂ መልክዓ ምድሮችን ያስሱ።',
    },
    accentColor: '#11422B',
    highlightStat: {
      en: '12+ Mapped Highland Trail Corridors',
      am: '12+ የተመረጡ የተራራ የእግር ጉዞ መስመሮች',
    },
  },
  {
    slug: 'experiences',
    title: {
      en: 'Local Experiences',
      am: 'የአካባቢ ተሞክሮዎች',
    },
    subtitle: {
      en: 'Highland coffee ceremonies, enset gastronomy, and weekly markets',
      am: 'የደጋ ቡና ሥነ-ሥርዓት፣ የእንሰት ምግቦች እና ሳምንታዊ ገበያዎች',
    },
    description: {
      en: 'Share forest-grown organic coffee, organic highland honey, and traditional dishes with host families in Sawla, Beto, and Galma.',
      am: 'በሳውላ፣ ቤቶ እና ጋልማ ከአካባቢው ማኅበረሰብ ጋር የተፈጥሮ የደን ቡና፣ የደጋ ማር እና ባህላዊ ምግቦችን ይቋደሱ።',
    },
    accentColor: '#92400E',
    highlightStat: {
      en: '100% Community-Hosted Encounters',
      am: '100% በማኅበረሰቡ የሚመሩ ተሞክሮዎች',
    },
  },
]

export const GOFA_DESTINATIONS: GofaDestination[] = [
  {
    slug: 'sawla-highland-skyline-and-market',
    category: 'experiences',
    woreda: {
      en: 'Sawla City Administration',
      am: 'ሳውላ ከተማ አስተዳደር',
    },
    title: {
      en: 'Sawla Highland Skyline & Cultural Market',
      am: 'የሳውላ ከተማ እይታ እና ባህላዊ ገበያ',
    },
    tagline: {
      en: 'The vibrant administrative and commercial gateway to Gofa Zone',
      am: 'የጎፋ ዞን ዋና ከተማ እና የባህልና የንግድ መግቢያ በር',
    },
    summary: {
      en: 'Set at the foot of emerald hills in Demba Gofa, Sawla blends bustling weekly artisan markets, garden coffee houses, and panoramic sunset viewpoints.',
      am: 'በአረንጓዴ ተራሮች ግርጌ የምትገኘው ሳውላ ከተማ ደማቅ የዕደ-ጥበብ ገበያዎችን፣ የቡና መዝናኛዎችን እና ማራኪ የተራራ እይታዎችን አጣምራ ይዛለች።',
    },
    story: [
      {
        en: 'As the administrative capital of Gofa Zone, Sawla welcomes visitors arriving from Arba Minch, Wolaita Sodo, and Jinka with tree-lined avenues and immediate access to surrounding highland ridges.',
        am: 'የጎፋ ዞን ዋና ከተማ የሆነችው ሳውላ ከአርባ ምንጭ፣ ከወላይታ ሶዶ እና ከጂንካ የሚመጡ እንግዶችን በአረንጓዴ ጎዳናዎቿ እና በዙሪያዋ በሚገኙ ውብ ተራሮች ትቀበላለች።',
      },
      {
        en: 'On market days, traders from high-altitude kebeles bring woven Dunguze cloth, organic white and forest honey, spices,korarima (Ethiopian cardamom), and hand-carved calabashes into the heart of town.',
        am: 'በገበያ ቀናት ከደጋማ ቀበሌዎች የሚመጡ ነጋዴዎች የዱንጉዜ ባህላዊ ልብሶችን፣ የተፈጥሮ ማር፣ ኮረሪማ፣ ቅመማ ቅመሞችን እና የእጅ ጥበብ ውጤቶችን ያቀርባሉ።',
      },
    ],
    elevationMeters: 1520,
    distanceFromSawlaKm: 0,
    bestSeason: {
      en: 'Year-round (Peak clarity: October – March)',
      am: 'ዓመቱን ሙሉ (ከጥቅምት – መጋቢት ምቹ ወቅት)',
    },
    travelTime: {
      en: 'City center & 20-minute ridge walk',
      am: 'በከተማው ውስጥ እና የ20 ደቂቃ የእግር ጉዞ',
    },
    difficulty: {
      en: 'Easy · Suitable for all travelers',
      am: 'ቀላል · ለሁሉም ጎብኚዎች ተስማሚ',
    },
    coordinates: { lat: 6.2994, lng: 36.8852 },
    highlights: [
      {
        en: 'Weekly Sawla Cultural & Spice Market featuring korarima and Dunguze textiles',
        am: 'ኮረሪማ እና የዱንጉዜ ጥበብ የሚገኝበት የሳውላ ሳምንታዊ ባህላዊ ገበያ',
      },
      {
        en: 'Golden-hour panoramic lookout above the northern Sawla ridge',
        am: 'በሰሜናዊ ሳውላ ተራራ ላይ የሚገኝ የጀምበር መጥለቂያ ማራኪ እይታ',
      },
      {
        en: 'Traditional garden coffee ceremonies roasted with local highland spices',
        am: 'በአካባቢው ቅመማ ቅመም የሚዘጋጅ ባህላዊ የቡና ሥነ-ሥርዓት',
      },
    ],
    activities: [
      { en: 'Guided market & artisan workshop walk', am: 'የገበያ እና የዕደ-ጥበብ ጉብኝት' },
      { en: 'Sunset ridge photography hike', am: 'የጀምበር መጥለቂያ የፎቶግራፍ የእግር ጉዞ' },
      { en: 'Farm-to-cup Gofa coffee tasting', am: 'የጎፋ ቡና ቅምሻ' },
    ],
    practicalTips: [
      {
        en: 'Visit the central market between 8:30 AM and 11:30 AM for the liveliest craft and spice trading.',
        am: 'የዕደ-ጥበብ እና የቅመማ ቅመም ገበያውን በደንብ ለመመልከት ከጠዋቱ 2፡30 እስከ 5፡30 ይጎብኙ።',
      },
      {
        en: 'Sawla serves as the best base for arranging 4x4 transport and licensed local guides across Gofa Zone.',
        am: 'ወደ ሌሎች የጎፋ ዞን ወረዳዎች ለመጓዝ የተሽከርካሪ እና የአስጎብኚ አገልግሎት በሳውላ ማዘጋጀት ይመከራል።',
      },
    ],
    heroGradient: 'linear-gradient(135deg, #11422B 0%, #1B5E3F 55%, #B45309 100%)',
    featured: true,
  },
  {
    slug: 'bulki-and-gezei-gofa-cloud-ridges',
    category: 'adventure',
    woreda: {
      en: 'Gezei Gofa Woreda (Bulki)',
      am: 'ገዜ ጎፋ ወረዳ (ቡልቂ)',
    },
    title: {
      en: 'Bulki & Gezei Gofa Cloud Forest Ridges',
      am: 'የቡልቂ እና ገዜ ጎፋ ጭጋጋማ የተራራ ሰንሰለቶች',
    },
    tagline: {
      en: 'Cool alpine pastures, bamboo groves, and sweeping Rift-to-Omo vistas',
      am: 'ቀዝቃዛ ደጋማ መልክዓ ምድር፣ የቀርከሃ ደኖች እና አስደናቂ የተራራ እይታዎች',
    },
    summary: {
      en: 'Climbing rapidly south of Sawla to over 2,500 meters, Bulki and the Gezei Gofa highlands offer dramatic terraced valleys, waterfalls, and cool trekking trails.',
      am: 'ከሳውላ በስተደቡብ ከ2,500 ሜትር በላይ ከፍታ ላይ የሚገኘው የቡልቂ እና ገዜ ጎፋ ደጋማ አካባቢ በእርከን የተሸፈኑ ሸለቆዎችን፣ ፏፏቴዎችን እና የእግር ጉዞ መስመሮችን ያቀርባል።',
    },
    story: [
      {
        en: 'The winding ascent from Sawla to Bulki town passes through three distinct ecological zones in under an hour—transitioning from warm fruit orchards into dense enset gardens and highland bamboo stands.',
        am: 'ከሳውላ ወደ ቡልቂ የሚወስደው ጠመዝማዛ መንገድ በአንድ ሰዓት ውስጥ ከሞቃታማ የፍራፍሬ አትክልቶች ወደ ጥቅጥቅ ያሉ የእንሰት ማሳዎች እና የደጋ ቀርከሃ ደኖች ይሸጋገራል።',
      },
      {
        en: 'Trekkers walking the ridgelines around Bulki are rewarded with morning mist rolling across deep valleys and authentic encounters with highland farming homesteads built from split bamboo.',
        am: 'በቡልቂ ተራሮች ላይ የሚጓዙ ጎብኚዎች በሸለቆዎቹ ላይ የሚንሳፈፈውን የማለዳ ጭጋግ እና ከቀርከሃ የተሠሩ ውብ የገጠር መኖሪያ ቤቶችን ይመለከታሉ።',
      },
    ],
    elevationMeters: 2540,
    distanceFromSawlaKm: 22,
    bestSeason: {
      en: 'October – April (dry trails & crisp mountain views)',
      am: 'ከጥቅምት – ሚያዝያ (ለእግር ጉዞ እና ለእይታ ምቹ ወቅት)',
    },
    travelTime: {
      en: '45 mins by 4x4 from Sawla + half-day or full-day trek',
      am: 'ከሳውላ የ45 ደቂቃ የመኪና ጉዞ እና የግማሽ/ሙሉ ቀን የእግር ጉዞ',
    },
    difficulty: {
      en: 'Moderate · Highland trail walking',
      am: 'መካከለኛ · የተራራ ላይ የእግር ጉዞ',
    },
    coordinates: { lat: 6.2167, lng: 36.8333 },
    highlights: [
      {
        en: '2,500m+ escarpment viewpoints overlooking southwestern Gofa valleys',
        am: 'ከ2,500 ሜትር በላይ ከፍታ ያላቸው የሸለቆ መመልከቻ ስፍራዎች',
      },
      {
        en: 'Indigenous highland bamboo architecture and enset agroforestry',
        am: 'ባህላዊ የቀርከሃ አሠራር እና የእንሰት ጥምር ግብርና',
      },
      {
        en: 'Seasonal mountain cascades and cold mineral springs',
        am: 'የተራራ ላይ ፏፏቴዎች እና ቀዝቃዛ የተፈጥሮ ምንጮች',
      },
    ],
    activities: [
      { en: 'Ridge-to-ridge guided day trek', am: 'በአስጎብኚ የሚመራ የተራራ የእግር ጉዞ' },
      { en: 'Highland birdwatching & botany walk', am: 'የአዕዋፍ እና የዕፅዋት ጉብኝት' },
      { en: 'Homestead honey & roasted barley visit', am: 'የደጋ ማር እና የገብስ ቆሎ ቅምሻ' },
    ],
    practicalTips: [
      {
        en: 'Pack a warm fleece or windproof layer; Bulki temperatures drop quickly in the late afternoon.',
        am: 'በቡልቂ ከሰዓት በኋላ አየሩ ስለሚቀዘቅዝ ሙቀት የሚሰጥ ልብስ ይያዙ።',
      },
      {
        en: 'Start before 7:00 AM from Sawla to catch crystal-clear valley views before midday clouds gather.',
        am: 'የማለዳውን ጥርት ያለ እይታ ለማግኘት ከሳውላ ከጠዋቱ 1፡00 ሰዓት በፊት ይነሱ።',
      },
    ],
    heroGradient: 'linear-gradient(135deg, #0F172A 0%, #11422B 55%, #1B5E3F 100%)',
    featured: true,
  },
  {
    slug: 'maze-valley-wildlife-corridor-zala',
    category: 'nature',
    woreda: {
      en: 'Zala & Uba Debretsehay Corridor',
      am: 'ዛላ እና ኡባ ደብረፀሐይ መስመር',
    },
    title: {
      en: 'Maze Valley & Savanna Wildlife Corridor',
      am: 'የማዜ ሸለቆ እና የዱር እንስሳት መስመር',
    },
    tagline: {
      en: 'Golden savanna plains and riverine gallery forests on Gofa’s eastern frontier',
      am: 'በጎፋ ምሥራቃዊ ወሰን የሚገኝ የሳቫና መስክ እና የወንዝ ዳርቻ ደን',
    },
    summary: {
      en: 'Along the lower elevations of Zala and Uba Debretsehay bordering the Maze river basin, open savanna woodlands shelter Swayne’s hartebeest, greater kudu, and rich birdlife.',
      am: 'በዛላ እና ኡባ ደብረፀሐይ ዝቅተኛ ስፍራዎች በማዜ ወንዝ ተፋሰስ አቅራቢያ የሚገኘው የሳቫና ደን ቆርኬን፣ አጋዘንን እና የተለያዩ አዕዋፍን ያስጠልላል።',
    },
    story: [
      {
        en: 'Descending east from the Gofa highlands toward Galma and Beto reveals a striking contrast: cool mountain terraces give way to broad acacia savannas and lush riverine corridors feeding the Maze watershed.',
        am: 'ከጎፋ ደጋማ ተራሮች ወደ ጋልማ እና ቤቶ ሲወርዱ መልክዓ ምድሩ ከተራራ እርከኖች ወደ ሰፊ የግራር ሳቫና እና የማዜ ወንዝ ተፋሰስ ደኖች ይቀየራል።',
      },
      {
        en: 'Early morning excursions along the savanna margins offer sightings of endemic Swayne’s hartebeest, waterbuck, vervet monkeys, and over a hundred savanna and riverine bird species.',
        am: 'በማለዳ የሚደረግ የዱር እንስሳት ጉብኝት ብርቅዬውን የስዌይን ቆርኬ፣ ድኩላ፣ ጦጣዎችን እና ከመቶ በላይ የአዕዋፍ ዝርያዎችን ለመመልከት ያስችላል።',
      },
    ],
    elevationMeters: 1050,
    distanceFromSawlaKm: 48,
    bestSeason: {
      en: 'November – March (short grass for wildlife viewing)',
      am: 'ከኅዳር – መጋቢት (የዱር እንስሳትን ለመመልከት ምቹ ወቅት)',
    },
    travelTime: {
      en: '1.5 hours by 4x4 from Sawla',
      am: 'ከሳውላ የ1 ሰዓት ተኩል የ4x4 መኪና ጉዞ',
    },
    difficulty: {
      en: 'Easy to Moderate · 4x4 & savanna walk',
      am: 'ቀላል/መካከለኛ · የመኪና እና የሜዳ የእግር ጉዞ',
    },
    coordinates: { lat: 6.185, lng: 37.145 },
    highlights: [
      {
        en: 'Habitat corridor for Ethiopia’s endemic Swayne’s hartebeest (Korkay)',
        am: 'የኢትዮጵያ ብርቅዬ የስዌይን ቆርኬ መገኛ መስመር',
      },
      {
        en: 'Gallery forests and natural warm springs along the river basin',
        am: 'በወንዙ ተፋሰስ የሚገኙ የተፈጥሮ ደኖች እና ፍልውሃዎች',
      },
      {
        en: 'Dramatic backdrop of the Gofa and Gughe mountain ranges',
        am: 'የጎፋ እና የጉጌ ተራሮች ማራኪ እይታ',
      },
    ],
    activities: [
      { en: 'Dawn & dusk savanna wildlife drive', am: 'የማለዳ እና የምሽት የዱር እንስሳት ጉብኝት' },
      { en: 'Riverine gallery forest birding walk', am: 'የወንዝ ዳርቻ የአዕዋፍ ጉብኝት' },
      { en: 'Natural thermal spring stopover', am: 'የተፈጥሮ ፍልውሃ ጉብኝት' },
    ],
    practicalTips: [
      {
        en: 'Bring binoculars, sun protection, and plenty of drinking water for lowland savanna excursions.',
        am: 'ለቆላማው ጉብኝት መነጽር (ባይኖኩላር)፣ የፀሐይ መከላከያ እና በቂ የመጠጥ ውሃ ይያዙ።',
      },
    ],
    heroGradient: 'linear-gradient(135deg, #7C2D12 0%, #B45309 50%, #1B5E3F 100%)',
    featured: true,
  },
  {
    slug: 'melo-koza-omo-gorge-escarpment',
    category: 'nature',
    woreda: {
      en: 'Melo Koza Woreda (Laha)',
      am: 'መሎ ኮዛ ወረዳ (ላሃ)',
    },
    title: {
      en: 'Melo Koza Escarpment & Omo Gorge Overlooks',
      am: 'የመሎ ኮዛ ተራሮች እና የኦሞ ሸለቆ መመልከቻዎች',
    },
    tagline: {
      en: 'Towering western cliffs plunging toward the Omo River curves',
      am: 'ወደ ኦሞ ወንዝ ሸለቆ የሚወርዱ አስደናቂ ምዕራባዊ ተራሮች',
    },
    summary: {
      en: 'In northwestern Gofa Zone around Laha, Melo Koza commands breathtaking viewpoints over the deep Omo River canyon, wild forest coffee groves, and cascading tributaries.',
      am: 'በሰሜን ምዕራብ ጎፋ ዞን በላሃ አካባቢ የሚገኘው መሎ ኮዛ በኦሞ ወንዝ ሸለቆ ላይ አስደናቂ እይታዎችን፣ የተፈጥሮ የደን ቡናን እና ፏፏቴዎችን ያቀርባል።',
    },
    story: [
      {
        en: 'Melo Koza forms Gofa Zone’s wildest western frontier, where high plateaus drop more than a vertical kilometer toward the meandering Omo River valley.',
        am: 'መሎ ኮዛ የጎፋ ዞን ምዕራባዊ የተፈጥሮ ግምጃ ቤት ሲሆን፣ ከፍተኛ አምባዎች ወደ ኦሞ ወንዝ ሸለቆ ከአንድ ኪሎ ሜትር በላይ ቁልቁል የሚወርዱበት አካባቢ ነው።',
      },
      {
        en: 'Its shaded mid-altitude forests nurture heirloom coffee varieties and spice gardens cultivated by local families for generations.',
        am: 'ጥላው የበዛበት መካከለኛው የደን ክፍል ለትውልዶች በአካባቢው አርሶ አደሮች የተጠበቁ ጥንታዊ የቡና እና የቅመማ ቅመም ዝርያዎችን ያበቅላል።',
      },
    ],
    elevationMeters: 2180,
    distanceFromSawlaKm: 64,
    bestSeason: {
      en: 'October – March (dry highland roads)',
      am: 'ከጥቅምት – መጋቢት (ደረቅ የጉዞ ወቅት)',
    },
    travelTime: {
      en: '2.5 hours by 4x4 from Sawla',
      am: 'ከሳውላ የ2 ሰዓት ተኩል የ4x4 መኪና ጉዞ',
    },
    difficulty: {
      en: 'Moderate to Challenging · Remote expedition',
      am: 'መካከለኛ/ከባድ · የሩቅ ተራራ ጉዞ',
    },
    coordinates: { lat: 6.465, lng: 36.612 },
    highlights: [
      {
        en: 'Panoramic canyon overlooks above the middle Omo River basin',
        am: 'የኦሞ ወንዝ ሸለቆን ከከፍታ የሚያሳዩ አስደናቂ መመልከቻዎች',
      },
      {
        en: 'Shade-grown heirloom forest coffee and korarima spice gardens',
        am: 'በደን ጥላ ውስጥ የሚበቅል የተፈጥሮ ቡና እና ኮረሪማ',
      },
      {
        en: 'Untouched waterfall tributaries carving through basalt cliffs',
        am: 'በተራራ አለቶች መካከል የሚፈሱ ፏፏቴዎች',
      },
    ],
    activities: [
      { en: 'Omo canyon rim overland expedition', am: 'የኦሞ ሸለቆ ጠርዝ የመኪና እና የእግር ጉዞ' },
      { en: 'Forest coffee & spice origin tour', am: 'የደን ቡና እና ቅመማ ቅመም ማሳ ጉብኝት' },
    ],
    practicalTips: [
      {
        en: 'A high-clearance 4x4 vehicle and local guide from Sawla or Laha are required for Melo Koza routes.',
        am: 'ወደ መሎ ኮዛ ለሚደረግ ጉዞ የ4x4 ተሽከርካሪ እና የአካባቢው አስጎብኚ ያስፈልጋል።',
      },
    ],
    heroGradient: 'linear-gradient(135deg, #11422B 0%, #0F172A 60%, #7C2D12 100%)',
    featured: true,
  },
  {
    slug: 'oyda-cultural-villages-and-terraces',
    category: 'culture',
    woreda: {
      en: 'Oyda Woreda',
      am: 'ኦይዳ ወረዳ',
    },
    title: {
      en: 'Oyda Cultural Villages & Terraced Hills',
      am: 'የኦይዳ ባህላዊ መንደሮች እና የእርከን ተራሮች',
    },
    tagline: {
      en: 'Distinctive linguistic heritage, polyphonic song, and sustainable hillside farming',
      am: 'ልዩ የቋንቋ ቅርስ፣ ባህላዊ ዜማዎች እና የዘመናት የተራራ ላይ እርሻ ጥበብ',
    },
    summary: {
      en: 'In southern Gofa Zone, Oyda villages preserve a rich Omotic linguistic and musical heritage alongside sculpted agricultural terraces and communal craftsmanship.',
      am: 'በደቡባዊ ጎፋ ዞን የሚገኙት የኦይዳ መንደሮች ጥንታዊ የቋንቋ እና የሙዚቃ ቅርሶችን ከማራኪ የተራራ እርከኖች እና የዕደ-ጥበብ ውጤቶች ጋር ጠብቀው ይገኛሉ።',
    },
    story: [
      {
        en: 'Situated between the Gofa highlands and the Ari escarpment, Oyda communities are renowned for their warm hospitality, intricate bamboo homesteads, and communal harvest songs.',
        am: 'በጎፋ ደጋማ ተራሮች እና በአሪ መካከል የሚገኘው የኦይዳ ማኅበረሰብ በሞቅ ያለ አቀባበሉ፣ በቀርከሃ ቤቶች አሠራሩ እና በኅብረት ዜማዎቹ ይታወቃል።',
      },
    ],
    elevationMeters: 1950,
    distanceFromSawlaKm: 35,
    bestSeason: {
      en: 'September –April (cultural celebrations & dry paths)',
      am: 'ከመስከረም – ሚያዝያ (ለባህላዊ በዓላት እና ለጉዞ ምቹ)',
    },
    travelTime: {
      en: '1 hour from Sawla',
      am: 'ከሳውላ የ1 ሰዓት ጉዞ',
    },
    difficulty: {
      en: 'Easy to Moderate · Village walk',
      am: 'ቀላል/መካከለኛ · የመንደር የእግር ጉዞ',
    },
    coordinates: { lat: 6.095, lng: 36.785 },
    highlights: [
      {
        en: 'Living Oyda and Gofa musical traditions with bamboo flutes and drums',
        am: 'በዋሽንት እና በከበሮ የሚታጀቡ የኦይዳ እና የጎፋ ባህላዊ ሙዚቃዎች',
      },
      {
        en: 'Master weavers producing vibrant red, yellow, and black Dunguze patterns',
        am: 'ቀይ፣ ቢጫ እና ጥቁር ቀለማት ያሉትን የዱንጉዜ ጥበብ የሚሠሩ የሸማ ጥበበኞች',
      },
    ],
    activities: [
      { en: 'Community-led cultural village walk', am: 'በማኅበረሰቡ የሚመራ የባህል መንደር ጉብኝት' },
      { en: 'Traditional weaving & pottery demonstration', am: 'የሸማ እና የሸክላ ጥበብ ትዕይንት' },
    ],
    practicalTips: [
      {
        en: 'Always ask permission through your local guide before photographing elders or family compounds.',
        am: 'የአካባቢውን አዛውንቶች እና መኖሪያ ቤቶች ፎቶ ከማንሳትዎ በፊት በአስጎብኚዎ አማካኝነት ፈቃድ ይጠይቁ።',
      },
    ],
    heroGradient: 'linear-gradient(135deg, #B45309 0%, #7C2D12 55%, #0F172A 100%)',
    featured: true,
  },
  {
    slug: 'ancient-gofa-royal-hilltop-heritage',
    category: 'history',
    woreda: {
      en: 'Demba Gofa & Gezei Gofa Historic Ridge',
      am: 'ደምባ ጎፋ እና ገዜ ጎፋ ታሪካዊ ተራሮች',
    },
    title: {
      en: 'Ancient Gofa Royal Hilltop & Sacred Groves',
      am: 'የቀድሞ የጎፋ ነገሥታት ታሪካዊ ስፍራዎች እና ጥንታዊ ደኖች',
    },
    tagline: {
      en: 'Historic royal enclosures, defensive earthworks, and oral chronicles of the Gofa Kingdom',
      am: 'የቀድሞ ነገሥታት መቀመጫዎች፣ ጥንታዊ የመከላከያ ምሽጎች እና የታሪክ አሻራዎች',
    },
    summary: {
      en: 'Explore the high ridges where traditional Kawo (kings) of Gofa held court, surrounded by ancient indigenous trees, stone assembly seats, and sweeping defensive lookouts.',
      am: 'የቀድሞዎቹ የጎፋ ነገሥታት (ካዎ) ይመሩባቸው የነበሩትን ታሪካዊ ተራሮች፣ ጥንታዊ ዛፎች፣ የሸንጎ ስፍራዎች እና የመከላከያ ምሽጎች ይጎብኙ።',
    },
    story: [
      {
        en: 'Before modern administrative boundaries, the Gofa highlands were governed from strategic hilltop sites overlooking trade paths connecting the Omo basin with the Rift Valley lakes.',
        am: 'የጎፋ ደጋማ አካባቢዎች የኦሞን ተፋሰስ ከስምጥ ሸለቆ ሐይቆች ጋር የሚያገናኙ የንግድ መስመሮችን ከከፍታ ከሚቆጣጠሩ ታሪካዊ የተራራ ላይ ማዕከላት ይተዳደሩ ነበር።',
      },
      {
        en: 'Local historians and elders still recount the lineages, judicial assemblies, and conservation traditions that protected sacred Podocarpus and Sycamore groves on these ridges.',
        am: 'የአካባቢው የታሪክ አዋቂዎች እና አዛውንቶች የነገሥታቱን የዘር ሐረግ፣ የባህላዊ ፍርድ አደባባዮችን እና ጥንታዊ ደኖች እንዴት ይጠበቁ እንደነበር ያስረዳሉ።',
      },
    ],
    elevationMeters: 2380,
    distanceFromSawlaKm: 18,
    bestSeason: {
      en: 'October – May',
      am: 'ከጥቅምት – ግንቦት',
    },
    travelTime: {
      en: '40 mins drive from Sawla + 1-hour heritage walk',
      am: 'ከሳውላ የ40 ደቂቃ የመኪና ጉዞ እና የ1 ሰዓት የእግር ጉዞ',
    },
    difficulty: {
      en: 'Easy to Moderate',
      am: 'ቀላል/መካከለኛ',
    },
    coordinates: { lat: 6.252, lng: 36.854 },
    highlights: [
      {
        en: 'Historic Kawo royal assembly grounds and stone boundary trenches',
        am: 'የቀድሞ ነገሥታት (ካዎ) የሸንጎ አደባባዮች እና ጥንታዊ የድንጋይ ምሽጎች',
      },
      {
        en: 'Centuries-old sacred indigenous forest groves preserved by customary law',
        am: 'በባህላዊ ሥርዓት ተጠብቀው የቆዩ የብዙ መቶ ዓመታት እድሜ ያላቸው ጥንታዊ ደኖች',
      },
    ],
    activities: [
      { en: 'Oral history walk with local heritage guides', am: 'ከታሪክ አዋቂዎች ጋር የሚደረግ የቅርስ ጉብኝት' },
      { en: 'Panoramic ridge trail to Demba Gofa', am: 'የደምባ ጎፋ የተራራ ላይ የእግር ጉዞ' },
    ],
    practicalTips: [
      {
        en: 'Book an accredited cultural heritage guide through the Sawla Tourism Desk for full historical context.',
        am: 'ሙሉ ታሪካዊ ማብራሪያ ለማግኘት በሳውላ የቱሪዝም ቢሮ በኩል የታሪክ አስጎብኚ ያሲዙ።',
      },
    ],
    heroGradient: 'linear-gradient(135deg, #0F172A 0%, #7C2D12 55%, #B45309 100%)',
    featured: true,
  },
]

export function getCategoryBySlug(slug: string): GofaCategory | undefined {
  return GOFA_CATEGORIES.find((c) => c.slug === slug)
}

export function getDestinationsByCategory(slug?: string): GofaDestination[] {
  if (!slug || slug === 'all') return GOFA_DESTINATIONS
  return GOFA_DESTINATIONS.filter((d) => d.category === slug)
}

export function getDestinationBySlug(slug: string): GofaDestination | undefined {
  return GOFA_DESTINATIONS.find((d) => d.slug === slug)
}

export function tField(field: BilingualText, locale: AppLocale): string {
  return field[locale] || field.en
}
export type LocalizedText = BilingualText
