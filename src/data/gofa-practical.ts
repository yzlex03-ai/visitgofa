import type { LocalizedText } from '@/data/gofa-destinations'

export type PracticalGuideTopic =
  | 'transport_and_roads'
  | 'altitude_and_health'
  | 'cultural_etiquette'
  | 'money_and_connectivity'
  | 'packing_and_gear'
  | 'bureau_and_safety'

export type PackingClimateZone =
  | 'highland_cloud_forest'
  | 'maze_savanna'
  | 'all_zones'

export interface GofaPracticalGuideSection {
  heading: LocalizedText
  body: LocalizedText
}

export interface GofaPracticalGuide {
  slug: string
  topic: PracticalGuideTopic
  featured: boolean
  readTimeMinutes: number
  title: LocalizedText
  summary: LocalizedText
  keyTakeaways: LocalizedText[]
  detailedSections: GofaPracticalGuideSection[]
  safetyOrEtiquetteCallout: LocalizedText
  relatedDestinationSlugs: string[]
}

export interface GofaPackingItem {
  id: string
  zone: PackingClimateZone
  priority: 'essential' | 'recommended'
  item: LocalizedText
  reason: LocalizedText
}

export interface GofaPracticalFaq {
  id: string
  topic: PracticalGuideTopic
  question: LocalizedText
  answer: LocalizedText
}

export const GOFA_PRACTICAL_GUIDES: GofaPracticalGuide[] = [
  {
    slug: 'overland-and-airport-transport-corridors',
    topic: 'transport_and_roads',
    featured: true,
    readTimeMinutes: 4,
    title: {
      en: 'Getting to & Around Gofa Zone: Airport Gateways, Paved Trunk Roads & 4x4 Highland Tracks',
      am: 'ወደ ጎፋ ዞን መድረሻ እና የውስጥ ትራንስፖርት፡ አውሮፕላን ማረፊያዎች፣ ዋና መንገዶች እና የ4x4 የተራራ መስመሮች',
    },
    summary: {
      en: 'Sawla serves as Gofa Zone’s central transport hub, connected overland to Arba Minch Airport (AMH), Wolaita Sodo, and Jinka Airport (BCO), with high-clearance 4x4 vehicles recommended for Bulki, Oyda, and Melo Koza.',
      am: 'ሳውላ የጎፋ ዞን ዋና የትራንስፖርት ማዕከል ስትሆን ከአርባ ምንጭ አውሮፕላን ማረፊያ (AMH)፣ ከወላይታ ሶዶ እና ከጂንካ አውሮፕላን ማረፊያ (BCO) ጋር በየብስ ትገናኛለች፤ ወደ ቡልቂ፣ ኦይዳ እና መሎ ኮዛ ለመጓዝ ከፍተኛ የ4x4 ተሽከርካሪ ይመከራል።',
    },
    keyTakeaways: [
      {
        en: 'Nearest commercial air gateway: Arba Minch Airport (AMH), approximately 148 km (planning estimate: 3.5–4.5 hours overland) via the Rift Valley–Gofa approach.',
        am: 'ቅርቡ የአየር መግቢያ፦ የአርባ ምንጭ አውሮፕላን ማረፊያ (AMH)፣ ወደ 148 ኪ.ሜ (የእቅድ ግምት፦ ከ3.5–4.5 ሰዓት የመኪና ጉዞ)።',
      },
      {
        en: 'Northern overland trunk route: Wolaita Sodo to Sawla (approximately 138 km, planning estimate: 3–4 hours).',
        am: 'የሰሜን የየብስ መስመር፦ ከወላይታ ሶዶ ወደ ሳውላ (ወደ 138 ኪ.ሜ፣ የእቅድ ግምት፦ ከ3–4 ሰዓት)።',
      },
      {
        en: 'Highland ascents above 2,000m (Bulki/Gezei Gofa, Oyda, and Melo Koza) require a high-clearance 4x4 vehicle, especially after afternoon showers.',
        am: 'ከ2,000 ሜትር በላይ ወደሚገኙት የቡልቂ (ገዜ ጎፋ)፣ ኦይዳ እና መሎ ኮዛ ተራሮች ለመውጣት በተለይ በዝናብ ወቅት የ4x4 ተሽከርካሪ ያስፈልጋል።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Regional Air & Overland Gateways to Sawla',
          am: 'ወደ ሳውላ የሚያስገቡ የአየር እና የየብስ መግቢያዎች',
        },
        body: {
          en: 'Travelers flying Ethiopian Airlines domestic services most commonly land at Arba Minch Airport (AMH) to the east or Jinka Airport (BCO) to the south, then continue overland to Sawla. Early morning departures before 07:30 EAT provide the smoothest river-valley and escarpment driving conditions.',
          am: 'በኢትዮጵያ አየር መንገድ የሀገር ውስጥ በረራ የሚጠቀሙ ጎብኚዎች በአርባ ምንጭ (AMH) ወይም በጂንካ (BCO) አውሮፕላን ማረፊያዎች አድርገው በየብስ ወደ ሳውላ መግባት ይችላሉ። ማለዳ ከጠዋቱ 1:30 በፊት መነሳት ለጉዞ ምቹ ነው።',
        },
      },
      {
        heading: {
          en: 'Intra-Zonal Transport: 4x4 Charters vs. Public Minibuses',
          am: 'የዞኑ የውስጥ ትራንስፖርት፡ የ4x4 ኪራይ እና የሕዝብ ትራንስፖርት',
        },
        body: {
          en: 'Regional minibuses connect Sawla with Demba Gofa, Bulki town, and the Maze highway corridor on market days. For multi-stop photography, trailhead drop-offs, or wet-season ascents toward Melo Koza and Oyda ridges, arrange a high-clearance 4x4 vehicle and local driver in Sawla.',
          am: 'የሕዝብ ሚኒባሶች ሳውላን ከደምባ ጎፋ፣ ከቡልቂ ከተማ እና ከማዜ ዋና መንገድ ጋር በገበያ ቀናት ያገናኛሉ። ለፎቶግራፍ፣ ለእግር ጉዞ መነሻዎች እና ወደ መሎ ኮዛ ወይም ኦይዳ ለመጓዝ በሳውላ የ4x4 ተሽከርካሪ መከራየት ይመከራል።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Avoid night driving on mountain switchbacks between Sawla, Bulki, and Laha (Melo Koza) due to evening mist and livestock on rural roads.',
      am: 'በሳውላ፣ ቡልቂ እና ላሃ (መሎ ኮዛ) የተራራ መንገዶች ላይ በምሽት ጭጋግ ምክንያት የማታ ጉዞን ያስወግዱ።',
    },
    relatedDestinationSlugs: [
      'sawla-highland-skyline-and-market',
      'bulki-and-gezei-gofa-cloud-ridges',
      'melo-koza-omo-gorge-escarpment',
    ],
  },
  {
    slug: 'highland-altitude-and-health-preparation',
    topic: 'altitude_and_health',
    featured: true,
    readTimeMinutes: 4,
    title: {
      en: 'Altitude, Microclimates & Wildlife Scout Protocols (900m Savanna to 2,850m Highlands)',
      am: 'የከፍታ ልዩነት፣ የአየር ንብረት እና የፓርክ ስካውት ደንቦች (ከ900 ሜትር ሳቫና እስከ 2,850 ሜትር ደጋ)',
    },
    summary: {
      en: 'Gofa Zone spans nearly 2,000 vertical meters between the warm Maze National Park savanna (900m–1,200m) and the cool afro-montane cloud ridges of Gezei Gofa and Melo Koza (2,400m–2,850m).',
      am: 'የጎፋ ዞን ከሞቃታማው የማዜ ብሔራዊ ፓርክ ሸለቆ (900–1,200 ሜትር) እስከ ቀዝቃዛው የገዜ ጎፋ እና መሎ ኮዛ ደጋማ ተራሮች (2,400–2,850 ሜትር) ድረስ ሰፊ የአየር ንብረት ልዩነት አለው።',
    },
    keyTakeaways: [
      {
        en: 'Acclimatize in Sawla (1,520m) on Day 1 before ascending above 2,500m in Bulki (Gezei Gofa) or Melo Koza.',
        am: 'ከ2,500 ሜትር በላይ ወደሚገኙት የቡልቂ እና የመሎ ኮዛ ተራሮች ከመውጣትዎ በፊት በመጀመሪያው ቀን በሳውላ (1,520 ሜትር) ሰውነትዎን ያለማምዱ።',
      },
      {
        en: 'Nighttime temperatures in Bulki and Oyda can drop to 8°C–11°C during the dry Bega season (October–February), while Maze Valley daytime temperatures exceed 30°C.',
        am: 'በቡልቂ እና ኦይዳ በበጋ ወቅት የሌሊት ቅዝቃዜ ከ8°C–11°C ሊወርድ ሲችል፣ በማዜ ሸለቆ ደግሞ የቀን ሙቀት ከ30°C በላይ ይደርሳል።',
      },
      {
        en: 'Always register with official park rangers and hire an accredited wildlife scout before entering Maze National Park Swayne’s Hartebeest habitats.',
        am: 'ወደ ማዜ ብሔራዊ ፓርክ የቆርኪ (Swayne’s Hartebeest) መጠለያ ከመግባትዎ በፊት በፓርኩ ጽ/ቤት ይመዝገቡ፤ የታጠቀ የፓርክ ስካውትም ይያዙ።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Pacing Highland Treks Above 2,400 Meters',
          am: 'ከ2,400 ሜትር በላይ በሚደረጉ የእግር ጉዞዎች ጥንቃቄ',
        },
        body: {
          en: 'When trekking the Sawla–Royal Hilltop–Bulki Cloud Ridge corridor (+1,080m vertical gain), carry at least 2.5 liters of treated water per person, wear broken-in trail boots with mud traction, and begin ascents at dawn before midday cloud cover builds.',
          am: 'ከሳውላ ወደ ነገሥታት ተራራ እና ቡልቂ በሚደረገው የእግር ጉዞ (+1,080 ሜትር ከፍታ) ለእያንዳንዱ ተጓዥ ቢያንስ 2.5 ሊትር ውሃ መያዝ፣ ለጭቃ የሚሆን የጉዞ ጫማ ማድረግ እና በማለዳ መነሳት ያስፈልጋል።',
        },
      },
      {
        heading: {
          en: 'Lowland Savanna Sun & Insect Protection in Maze Valley',
          am: 'በማዜ ሸለቆ የፀሐይ እና የነፍሳት መከላከያ',
        },
        body: {
          en: 'In the lower Maze River basin (950m) and Zala savanna borderlands, wear light long-sleeved neutral clothing, wide-brimmed sun hats, and DEET/picaridin insect repellent at dusk and dawn.',
          am: 'በማዜ ወንዝ ሸለቆ (950 ሜትር) እና በዛላ ቆላማ አካባቢዎች ቀላል እጅጌ ረጅም ልብስ፣ የፀሐይ ባርኔጣ እና የትንኝ መከላከያ ይጠቀሙ።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Keep a minimum 50-meter observation distance from endemic Swayne’s Hartebeest herds in Maze National Park and follow your scout’s hand signals at all times.',
      am: 'በማዜ ብሔራዊ ፓርክ ከሚገኙ ብርቅዬ የቆርኪ መንጋዎች ቢያንስ 50 ሜትር ርቀት ይጠብቁ፤ የፓርክ ስካውቱን መመሪያም ይከተሉ።',
    },
    relatedDestinationSlugs: [
      'bulki-and-gezei-gofa-cloud-ridges',
      'maze-valley-wildlife-corridor-zala',
      'melo-koza-omo-gorge-escarpment',
    ],
  },
  {
    slug: 'cultural-etiquette-and-photography-consent',
    topic: 'cultural_etiquette',
    featured: true,
    readTimeMinutes: 5,
    title: {
      en: 'Cultural Etiquette, Sacred Kawo Groves & Respectful Photography Consent',
      am: 'ባህላዊ ስነ-ምግባር፣ የተቀደሱ የነገሥታት ስፍራዎች ክብር እና የፎቶግራፍ ፈቃድ',
    },
    summary: {
      en: 'Gofa Zone’s heritage is living community life—from sacred Kawo hilltop forests and Gazze Maskala blessings to Dunguze weaving looms and Oyda bamboo homesteads. Respectful dialogue and explicit photography consent are essential.',
      am: 'የጎፋ ዞን ቅርስ ከማኅበረሰቡ የዕለት ተዕለት ሕይወት ጋር የተቆራኘ ነው። በነገሥታት ታሪካዊ ስፍራዎች፣ በጋዜ መስቀል በዓላት እና በዱንጉዜ የሸማ ማዕከላት ጉብኝት ወቅት የአካባቢውን ወግ ማክበር እና ለፎቶግራፍ ፈቃድ መጠየቅ ግዴታ ነው።',
    },
    keyTakeaways: [
      {
        en: 'Always ask explicit permission (through your local Gofatho/Oyda/Amharic guide) before photographing individuals, elders, children, or artisan weavers at work.',
        am: 'ግለሰቦችን፣ የሀገር ሽማግሌዎችን፣ ሕፃናትን ወይም የዱንጉዜ ሸማኔዎችን ፎቶግራፍ ከማንሳትዎ በፊት ሁልጊዜ በግልጽ ፈቃድ ይጠይቁ።',
      },
      {
        en: 'At Ancient Gofa Royal Hilltop Groves and sacred indigenous forest sites, stay on designated paths and never remove botanical specimens, stones, or artifacts.',
        am: 'በጥንታዊ የጎፋ ነገሥታት ተራራ እና በተቀደሱ ደኖች ውስጥ ከተፈቀደው መንገድ አይውጡ፤ ምንም አይነት እፅዋት፣ ድንጋይ ወይም ቅርስ አያንሱ።',
      },
      {
        en: 'When invited into a traditional Gofa or Oyda homestead for a Buna (coffee) ceremony, accept the first cup with your right hand as a sign of mutual respect.',
        am: 'በጎፋ ወይም በኦይዳ ባህላዊ ቤት ለቡና ሥነ-ሥርዓት ሲጋበዙ የአክብሮት ምልክት ይሆን ዘንድ ስኒውን በቀኝ እጅዎ ይቀበሉ።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Visiting Dunguze Weaving Workshops & Weekly Markets',
          am: 'የዱንጉዜ የሸማ ማዕከላትን እና ሳምንታዊ ገበያዎችን ሲጎበኙ',
        },
        body: {
          en: 'Authentic Gofa Dunguze textiles require days of hand-spinning and pit-loom weaving. Purchase directly from local weaver cooperatives in Sawla, Bulki, and Demba Gofa to ensure fair artisan compensation, and ask before handling delicate warp threads on active looms.',
          am: 'ትክክለኛ የጎፋ ዱንጉዜ ልብስ በእጅ ለመፍተል እና ለመሸመን ብዙ ቀናትን ይጠይቃል። የጥበብ ባለሙያዎችን ተጠቃሚ ለማድረግ በቀጥታ ከሳውላ፣ ቡልቂ እና ደምባ ጎፋ የሸማኔዎች ማኅበራት ይግዙ።',
        },
      },
      {
        heading: {
          en: 'Sacred Sites & Customary Elders’ Guidance',
          am: 'የታሪክ ስፍራዎች እና የሀገር ሽማግሌዎች መመሪያ',
        },
        body: {
          en: 'Several hilltop groves across Demba Gofa and Gezei Gofa are protected by centuries-old customary stewardship. Accompany an accredited heritage guide who can introduce you respectfully to local community custodians.',
          am: 'በደምባ ጎፋ እና በገዜ ጎፋ የሚገኙ የታሪክ ተራሮች እና ጥንታዊ ደኖች በባህላዊ ሥርዓት የሚጠበቁ ስለሆኑ ከአካባቢው የታሪክ አስጎብኚ ጋር ሆነው ይጎብኙ።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Drone photography is strictly regulated in Ethiopia and prohibited over national parks, administrative centers, and cultural assemblies without prior federal and zonal permits.',
      am: 'ያለ ህጋዊ የመንግሥት እና የዞኑ ፈቃድ በብሔራዊ ፓርኮች፣ በከተሞች እና በሕዝባዊ በዓላት ላይ ድሮን (Drone) ማብረር በጥብቅ የተከለከለ ነው።',
    },
    relatedDestinationSlugs: [
      'ancient-gofa-royal-hilltop-heritage',
      'oyda-cultural-villages-and-terraces',
      'sawla-highland-skyline-and-market',
    ],
  },
  {
    slug: 'banking-telebirr-and-mobile-connectivity',
    topic: 'money_and_connectivity',
    featured: true,
    readTimeMinutes: 3,
    title: {
      en: 'Cash (ETB), Banking, Telebirr & Offline GPX Navigation in Gofa Zone',
      am: 'የጥሬ ገንዘብ (ብር)፣ የባንክ አገልግሎት፣ ቴሌብር እና የኦፍላይን GPX ካርታ አጠቃቀም',
    },
    summary: {
      en: 'Prepare sufficient Ethiopian Birr (ETB) cash in Sawla before heading into highland villages or Maze National Park, and download VisitGofa GPX 1.1 tracks for offline mobile navigation.',
      am: 'ወደ ደጋማ መንደሮች ወይም ወደ ማዜ ብሔራዊ ፓርክ ከመጓዝዎ በፊት በሳውላ ከተማ በቂ የኢትዮጵያ ብር (ETB) በጥሬ ገንዘብ ይያዙ፤ የVisitGofa GPX 1.1 መስመሮችንም ለኦፍላይን ካርታ አስቀድመው ያውርዱ።',
    },
    keyTakeaways: [
      {
        en: 'Sawla has major bank branches (including Commercial Bank of Ethiopia) and ATMs, plus widespread Telebirr mobile money acceptance among town merchants.',
        am: 'በሳውላ ከተማ የኢትዮጵያ ንግድ ባንክን ጨምሮ ዋና ዋና ባንኮች፣ ኤቲኤሞች (ATM) እና የቴሌብር (Telebirr) አገልግሎት በስፋት ይገኛሉ።',
      },
      {
        en: 'Rural markets in Oyda, Melo Koza, Zala, and Uba Debretsehay operate primarily in cash (ETB) — carry small-denomination notes (ETB 10, 50, 100, 200) for market crafts, honey, and local guides.',
        am: 'በኦይዳ፣ መሎ ኮዛ፣ ዛላ እና ኡባ ደብረፀሐይ የገጠር ገበያዎች ግብይት በጥሬ ገንዘብ (ብር) ስለሚከናወን የ10፣ 50፣ 100 እና 200 ብር ኖቶችን ይያዙ።',
      },
      {
        en: 'Download GPX 1.1 corridor files from VisitGofa.com (/en/map or /am/map) onto Organic Maps, OsmAnd, or Garmin devices before leaving 4G coverage in Sawla.',
        am: 'ከሳውላ የ4G ኔትወርክ ከመውጣትዎ በፊት ከVisitGofa.com (/am/map) የGPX 1.1 መስመሮችን ወደ ስልክዎ ያውርዱ።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Currency & Foreign Exchange Transparency',
          am: 'የውጭ ምንዛሬ እና የባንክ አገልግሎት ግልጽነት',
        },
        body: {
          en: 'Exchange foreign currency (USD/EUR) only at authorized bank branches in Addis Ababa, Arba Minch, Wolaita Sodo, or Sawla and retain your official bank exchange receipts. Remember that all USD figures on VisitGofa.com use the disclosed illustrative planning rate (1 USD = 125.00 ETB configured 2026-11-26).',
          am: 'የውጭ ሀገር ገንዘብን (USD/EUR) በተፈቀደላቸው የባንክ ቅርንጫፎች ብቻ ይመንዝሩ፤ ደረሰኝዎንም ይያዙ። በVisitGofa.com ላይ የተጠቀሱት የዶላር ግምቶች ለእቅድ ማሳያ ብቻ የተቀመጡ (1 USD = 125.00 ETB በ2026-11-26) መሆናቸውን ያስታውሱ።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Keep a backup power bank (10,000mAh+) charged for multi-day treks in Bulki and Melo Koza where village electricity may be intermittent.',
      am: 'ወደ ቡልቂ እና መሎ ኮዛ ለብዙ ቀናት በሚደረግ የእግር ጉዞ ስልክዎን ለመሙላት ተጨማሪ ፓወር ባንክ (Power Bank) ይያዙ።',
    },
    relatedDestinationSlugs: [
      'sawla-highland-skyline-and-market',
      'melo-koza-omo-gorge-escarpment',
    ],
  },
  {
    slug: 'packing-checklist-highlands-and-savanna',
    topic: 'packing_and_gear',
    featured: false,
    readTimeMinutes: 3,
    title: {
      en: 'Dual-Zone Packing Guide: Cloud-Forest Ridges vs. Lowland Savanna',
      am: 'ለደጋማ የደመና ደኖች እና ለቆላማው የማዜ ሳቫና የሚያስፈልጉ የጉዞ ቁሳቁሶች',
    },
    summary: {
      en: 'Pack a modular layering system that transitions smoothly from misty 2,540m bamboo forest mornings in Bulki to sunny 950m wildlife walks in Maze National Park.',
      am: 'ከቡልቂ 2,540 ሜትር ጭጋጋማ የቀርከሃ ደኖች ወደ 950 ሜትር ሞቃታማው የማዜ ብሔራዊ ፓርክ ለሚደረግ ጉዞ የሚስማማ ተደራራቢ አልባሳትን ያዘጋጁ።',
    },
    keyTakeaways: [
      {
        en: 'Waterproof breathable outer shell + fleece mid-layer for Bulki, Oyda, and Melo Koza highland evenings.',
        am: 'ለቡልቂ፣ ኦይዳ እና መሎ ኮዛ ደጋማ ምሽቶች ውሃ የማያስገባ ጃኬት እና ሙቀት የሚሰጥ ሹራብ።',
      },
      {
        en: 'Broken-in ankle-support hiking boots with deep lugs for red-clay forest trails.',
        am: 'ለደጋማ የደን መንገዶች የሚሆን ጥሩ ጥርስ ያለው የእግር ጉዞ ጫማ።',
      },
      {
        en: 'Binoculars (8x42 or 10x42) for spotting Swayne’s Hartebeest and highland forest birdlife.',
        am: 'ብርቅዬውን የማዜ ቆርኪ እና የደን አዕዋፋትን ለመመልከት የሚያስችል መነጽር (Binoculars)።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Why Dual-Zone Packing Matters in Gofa',
          am: 'በጎፋ ዞን የሁለት የአየር ንብረት ዝግጅት ለምን ያስፈልጋል?',
        },
        body: {
          en: 'A 4-day or 7-day Gofa itinerary frequently combines a morning in a 2,500-meter cloud forest with an afternoon descent into a 1,000-meter river basin. Packing lightweight merino or synthetic layers lets you adapt within minutes.',
          am: 'የ4 ወይም የ7 ቀናት የጎፋ ጉዞ በአንድ ቀን ውስጥ ከ2,500 ሜትር ቀዝቃዛ ደጋ ወደ 1,000 ሜትር ሞቃታማ የወንዝ ሸለቆ መውረድን ሊያካትት ስለሚችል ቀላል ተደራራቢ ልብሶችን መያዝ ይመከራል።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Pack reusable water bottles and a compact filter or purification tablets to eliminate single-use plastic waste along rural trails.',
      am: 'በገጠር የእግር ጉዞ መስመሮች የፕላስቲክ ቆሻሻን ለመቀነስ እንደገና ጥቅም ላይ የሚውል የውሃ መያዣ ይጠቀሙ።',
    },
    relatedDestinationSlugs: [
      'bulki-and-gezei-gofa-cloud-ridges',
      'maze-valley-wildlife-corridor-zala',
    ],
  },
  {
    slug: 'tourism-bureau-registration-and-safety',
    topic: 'bureau_and_safety',
    featured: true,
    readTimeMinutes: 3,
    title: {
      en: 'Gofa Zone Culture & Tourism Bureau Registration, Accredited Guides & Visitor Safety',
      am: 'የጎፋ ዞን ባህል እና ቱሪዝም መምሪያ ምዝገባ፣ እውቅና ያላቸው አስጎብኚዎች እና የጎብኚዎች ደህንነት',
    },
    summary: {
      en: 'Coordinate local guide accreditation, woreda heritage visits, and verified service inquiries through the Gofa Zone Culture & Tourism Bureau desk in Sawla or the VisitGofa.com verified inquiry workflow.',
      am: 'እውቅና ያላቸው የአካባቢ አስጎብኚዎችን፣ የወረዳ ቅርስ ጉብኝቶችን እና የተረጋገጡ የአገልግሎት ጥያቄዎችን በሳውላ በሚገኘው የጎፋ ዞን ባህል እና ቱሪዝም መምሪያ ወይም በVisitGofa.com የጥያቄ ቅጽ በኩል ያስተባብሩ።',
    },
    keyTakeaways: [
      {
        en: 'Visit the Gofa Zone Culture & Tourism Bureau desk in central Sawla upon arrival for up-to-date seasonal road condition briefings and accredited local guide matching.',
        am: 'ሳውላ ሲደርሱ ወቅታዊ የመንገድ መረጃ እና እውቅና ያላቸው አስጎብኚዎችን ለማግኘት በሳውላ ማዕከል የሚገኘውን የጎፋ ዞን ባህል እና ቱሪዝም መምሪያ ይጎብኙ።',
      },
      {
        en: 'Data Integrity Policy: VisitGofa.com never fabricates unverified telephone numbers or street addresses. Directory entries marked "Sample / Test Record" use the protected portal inquiry workflow until bureau verification is completed.',
        am: 'የመረጃ ትክክለኛነት መርህ፦ VisitGofa.com ያልተረጋገጡ ስልክ ቁጥሮችን ወይም አድራሻዎችን በፍጹም አይፈጥርም። "የሙከራ መዝገብ" የተባሉ ተቋማት በቢሮው እስኪረጋገጡ ድረስ የመድረኩን የጥያቄ ቅጽ ይጠቀማሉ።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Working with Accredited Local Guides & Community Scouts',
          am: 'ከእውቅና ካላቸው የአካባቢ አስጎብኚዎች እና ስካውቶች ጋር መሥራት',
        },
        body: {
          en: 'Hiring an accredited guide who speaks Gofatho, Oyda, Amharic, and English enriches your understanding of Kawo royal history and Dunguze symbolism while ensuring smooth community introductions in rural kebeles.',
          am: 'ጎፋቶ፣ ኦይዳኛ፣ አማርኛ እና እንግሊዝኛ የሚናገር እውቅና ያለው የአካባቢ አስጎብኚ መያዝ የካዎ ነገሥታትን ታሪክ እና የዱንጉዜን ትርጉም በጥልቀት ለመረዳት ያግዛል።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Carry a physical copy of your passport/ID and any regional park entry receipts when traveling between woredas.',
      am: 'በወረዳዎች መካከል ሲጓዙ የመታወቂያ ወይም የፓስፖርት ኮፒ እና የፓርክ መግቢያ ደረሰኞችን ይያዙ።',
    },
    relatedDestinationSlugs: [
      'sawla-highland-skyline-and-market',
      'ancient-gofa-royal-hilltop-heritage',
    ],
  },
]

export const GOFA_PACKING_CHECKLIST: GofaPackingItem[] = [
  {
    id: 'pack-01-rain-shell',
    zone: 'highland_cloud_forest',
    priority: 'essential',
    item: {
      en: 'Waterproof breathable rain jacket & pack cover',
      am: 'ውሃ የማያስገባ የዝናብ ጃኬት እና የቦርሳ መሸፈኛ',
    },
    reason: {
      en: 'Misty showers occur year-round above 2,200m in Bulki, Oyda, and Melo Koza.',
      am: 'ከ2,200 ሜትር በላይ በቡልቂ፣ ኦይዳ እና መሎ ኮዛ በማንኛውም ወቅት ጭጋግ እና ካፊያ ሊኖር ይችላል።',
    },
  },
  {
    id: 'pack-02-fleece-layer',
    zone: 'highland_cloud_forest',
    priority: 'essential',
    item: {
      en: 'Thermal fleece or lightweight down mid-layer',
      am: 'ሙቀት የሚሰጥ ሹራብ ወይም ቀላል የብርድ ልብስ',
    },
    reason: {
      en: 'Highland nights drop to 8°C–11°C between October and February.',
      am: 'በደጋማ አካባቢዎች በበጋ ወቅት የሌሊት ቅዝቃዜ ከ8°C–11°C ስለሚደርስ።',
    },
  },
  {
    id: 'pack-03-hiking-boots',
    zone: 'highland_cloud_forest',
    priority: 'essential',
    item: {
      en: 'Ankle-support trekking boots with deep mud traction',
      am: 'ቁርጭምጭሚት የሚደግፍ እና ለጭቃ የሚሆን የእግር ጉዞ ጫማ',
    },
    reason: {
      en: 'Steep red-clay and bamboo forest trails on the Sawla–Bulki (+1,080m) ascent.',
      am: 'ከሳውላ ወደ ቡልቂ በሚወስደው የተራራ እና የቀርከሃ ደን መስመር ላይ ለመራመድ።',
    },
  },
  {
    id: 'pack-04-sun-hat-UPF',
    zone: 'maze_savanna',
    priority: 'essential',
    item: {
      en: 'Wide-brimmed sun hat, UV sunglasses & SPF 50+ sunscreen',
      am: 'ሰፊ የፀሐይ ባርኔጣ፣ የፀሐይ መነጽር እና የቆዳ መከላከያ (SPF 50+)',
    },
    reason: {
      en: 'Open savanna wildlife walks at 900m–1,100m in Maze National Park.',
      am: 'በማዜ ብሔራዊ ፓርክ (900–1,100 ሜትር) ለሚደረግ የቀን የዱር እንስሳት ጉብኝት።',
    },
  },
  {
    id: 'pack-05-insect-repellent',
    zone: 'maze_savanna',
    priority: 'essential',
    item: {
      en: 'DEET or Picaridin insect repellent & neutral long sleeves',
      am: 'የትንኝ መከላከያ ቅባት እና ቀላል እጅጌ ረጅም ልብሶች',
    },
    reason: {
      en: 'Dawn and dusk riverine walks along the Maze River corridor.',
      am: 'በማዜ ወንዝ ዳርቻ ማለዳ እና ማታ ለሚደረግ ጉብኝት።',
    },
  },
  {
    id: 'pack-06-binoculars',
    zone: 'maze_savanna',
    priority: 'recommended',
    item: {
      en: '8x42 or 10x42 binoculars & telephoto camera lens',
      am: 'የርቀት መመልከቻ መነጽር (Binoculars) እና ካሜራ',
    },
    reason: {
      en: 'Observing endemic Swayne’s Hartebeest herds from a respectful 50m+ distance.',
      am: 'ብርቅዬውን የማዜ ቆርኪ (Swayne’s Hartebeest) ከ50 ሜትር ርቀት በግልጽ ለመመልከት።',
    },
  },
  {
    id: 'pack-07-offline-gpx',
    zone: 'all_zones',
    priority: 'essential',
    item: {
      en: 'Smartphone with VisitGofa GPX 1.1 tracks & 10,000mAh+ power bank',
      am: 'የVisitGofa GPX 1.1 ካርታዎች የተጫኑበት ስልክ እና ፓወር ባንክ (10,000mAh+)',
    },
    reason: {
      en: 'Offline GPS navigation across remote ridge and gorge corridors.',
      am: 'ኔትወርክ በማይኖርባቸው የተራራ እና የሸለቆ መስመሮች አቅጣጫን ለማወቅ።',
    },
  },
  {
    id: 'pack-08-etb-cash',
    zone: 'all_zones',
    priority: 'essential',
    item: {
      en: 'Small-denomination Ethiopian Birr (ETB) cash notes withdrawn in Sawla',
      am: 'በሳውላ ከተማ የተዘጋጀ የኢትዮጵያ ብር (ETB) ጥሬ ገንዘብ (ዝርዝር ኖቶች)',
    },
    reason: {
      en: 'Direct purchases from rural Dunguze weavers, honey cooperatives, and village guides.',
      am: 'በገጠር ገበያዎች ከዱንጉዜ ሸማኔዎች እና ከማር አምራቾች በቀጥታ ለመግዛት።',
    },
  },
  {
    id: 'pack-09-water-filter',
    zone: 'all_zones',
    priority: 'recommended',
    item: {
      en: 'Reusable 1.5L water bottle & portable water filter',
      am: 'እንደገና ጥቅም ላይ የሚውል የውሃ መያዣ እና የውሃ ማጣሪያ',
    },
    reason: {
      en: 'Hydration on full-day treks while keeping Gofa trails plastic-free.',
      am: 'በሙሉ ቀን የእግር ጉዞ በቂ ውሃ ለመያዝ እና የፕላስቲክ ብክለትን ለመከላከል።',
    },
  },
  {
    id: 'pack-10-modest-shawl',
    zone: 'all_zones',
    priority: 'recommended',
    item: {
      en: 'Modest scarf/shawl & slip-off shoes for monasteries and sacred sites',
      am: 'ለገዳማት እና ለታሪካዊ ስፍራዎች የሚሆን ነጠላ/ሻሽ እና በቀላሉ የሚወልቅ ጫማ',
    },
    reason: {
      en: 'Visiting Uba Debretsehay cliff monastery and traditional elders’ compounds.',
      am: 'የኡባ ደብረፀሐይ ጥንታዊ ገዳምን እና ባህላዊ የታሪክ ስፍራዎችን በአክብሮት ለመጎብኘት።',
    },
  },
]

export const GOFA_PRACTICAL_FAQS: GofaPracticalFaq[] = [
  {
    id: 'faq-01-airport-to-sawla',
    topic: 'transport_and_roads',
    question: {
      en: 'What is the closest airport to Sawla and Gofa Zone?',
      am: 'ለሳውላ እና ለጎፋ ዞን ቅርቡ አውሮፕላን ማረፊያ የትኛው ነው?',
    },
    answer: {
      en: 'Arba Minch Airport (AMH) is the most popular air gateway (approximately 148 km / 3.5–4.5 hours overland to Sawla), followed by Jinka Airport (BCO) to the south (approximately 162 km / 4–5 hours overland).',
      am: 'የአርባ ምንጭ አውሮፕላን ማረፊያ (AMH) ዋናው መግቢያ ሲሆን (ወደ ሳውላ ወደ 148 ኪ.ሜ / ከ3.5–4.5 ሰዓት የመኪና ጉዞ)፣ በደቡብ በኩል ደግሞ የጂንካ አውሮፕላን ማረፊያ (BCO) (ወደ 162 ኪ.ሜ / ከ4–5 ሰዓት ጉዞ) ይገኛል።',
    },
  },
  {
    id: 'faq-02-4x4-requirement',
    topic: 'transport_and_roads',
    question: {
      en: 'Do I need a 4x4 vehicle to visit Bulki, Oyda, and Melo Koza?',
      am: 'ቡልቂን፣ ኦይዳን እና መሎ ኮዛን ለመጎብኘት የ4x4 ተሽከርካሪ ያስፈልጋል?',
    },
    answer: {
      en: 'Yes. While Sawla and the main Maze valley trunk corridor are accessible by standard vehicles in dry weather, ascending the steep unpaved mountain switchbacks to Bulki (2,540m), Oyda, and Melo Koza requires a high-clearance 4x4.',
      am: 'አዎ። ወደ ሳውላ እና ማዜ ዋና መንገድ በበጋ ወቅት በመደበኛ መኪና መጓዝ ቢቻልም፣ ወደ ቡልቂ (2,540 ሜትር)፣ ኦይዳ እና መሎ ኮዛ ተራሮች ለመውጣት ከፍተኛ የ4x4 ተሽከርካሪ ያስፈልጋል።',
    },
  },
  {
    id: 'faq-03-photography-consent',
    topic: 'cultural_etiquette',
    question: {
      en: 'What are the rules for photographing people, markets, and Dunguze weavers in Gofa Zone?',
      am: 'በጎፋ ዞን ሰዎችን፣ ገበያዎችን እና የዱንጉዜ ሸማኔዎችን ፎቶግራፍ ለማንሳት ደንቡ ምንድን ነው?',
    },
    answer: {
      en: 'Always request explicit verbal consent before taking close-up photographs of individuals, elders, or artisans. Your local guide can translate politely in Gofatho or Oyda. Drone flights are prohibited without official federal and zonal permits.',
      am: 'ማንኛውንም ግለሰብ፣ የሀገር ሽማግሌ ወይም የዕደ-ጥበብ ባለሙያ በቅርበት ፎቶግራፍ ከማንሳትዎ በፊት ሁልጊዜ በግልጽ ፈቃድ ይጠይቁ። ያለ ህጋዊ ፈቃድ ድሮን ማብረር የተከለከለ ነው።',
    },
  },
  {
    id: 'faq-04-atms-and-cash',
    topic: 'money_and_connectivity',
    question: {
      en: 'Are ATMs and mobile payments available across Gofa Zone?',
      am: 'በጎፋ ዞን የኤቲኤም (ATM) እና የሞባይል ክፍያ አገልግሎቶች አሉ?',
    },
    answer: {
      en: 'Bank branches, ATMs, and Telebirr mobile money are available in Sawla and Bulki town. However, rural markets, village homestays, and trail guides require Ethiopian Birr (ETB) cash in small denominations.',
      am: 'በሳውላ እና በቡልቂ ከተሞች ባንኮች፣ ኤቲኤሞች እና ቴሌብር ይገኛሉ። ይሁን እንጂ በገጠር ገበያዎች እና መንደሮች ክፍያ የሚፈጸመው በጥሬ ገንዘብ (ብር) ስለሆነ በሳውላ በቂ ጥሬ ገንዘብ ይያዙ።',
    },
  },
  {
    id: 'faq-05-best-season',
    topic: 'altitude_and_health',
    question: {
      en: 'When is the best time of year to visit Gofa Zone?',
      am: 'ጎፋ ዞንን ለመጎብኘት ምቹው የዓመቱ ወቅት መቼ ነው?',
    },
    answer: {
      en: 'October through February (the dry Bega season) offers the clearest highland ridge views, dry trekking trails, and peak Maze wildlife viewing. Late September features the vibrant Gazze Maskala celebrations, while March–May brings lush green valleys and white honey harvests.',
      am: 'ከጥቅምት እስከ የካቲት (የበጋ ወቅት) ለተራራ የእግር ጉዞ እና ለማዜ የዱር እንስሳት ጉብኝት እጅግ ምቹ ነው። መስከረም ወር የጋዜ መስቀል በዓል የሚከበርበት ሲሆን፣ ከመጋቢት–ግንቦት ደግሞ የደጋ ነጭ ማር የሚቆረጥበት አረንጓዴ ወቅት ነው።',
    },
  },
  {
    id: 'faq-06-sample-records-and-fx',
    topic: 'bureau_and_safety',
    question: {
      en: 'Are the business listings and trip cost figures on VisitGofa.com confirmed supplier quotes?',
      am: 'በVisitGofa.com ላይ ያሉት የንግድ ዝርዝሮች እና የበጀት ስሌቶች የተረጋገጡ የአቅራቢ ዋጋዎች ናቸው?',
    },
    answer: {
      en: 'No. In compliance with strict data-integrity standards, directory listings tagged "Sample / Test Record" are clearly labeled development records awaiting Gofa Zone Tourism Bureau verification, and all ETB/USD trip budgets are non-binding planning estimates using a disclosed illustrative rate (1 USD = 125.00 ETB configured 2026-11-26).',
      am: 'አይደሉም። "የሙከራ መዝገብ" የተባሉት የንግድ ዝርዝሮች በቱሪዝም ቢሮው ማረጋገጫ በመጠባበቅ ላይ ያሉ ሲሆኑ፣ የብር እና የዶላር የበጀት ስሌቶችም ለእቅድ ግምት ብቻ የቀረቡ ናቸው (1 USD = 125.00 ETB በ2026-11-26 የተቀመጠ)።',
    },
  },
]

export function getPracticalGuideBySlug(
  slug: string,
): GofaPracticalGuide | undefined {
  return GOFA_PRACTICAL_GUIDES.find((g) => g.slug === slug)
}
