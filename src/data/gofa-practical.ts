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
      en: 'Getting to and around Gofa Zone',
      am: 'ወደ ጎፋ ዞን መድረስና በዞኑ ውስጥ መንቀሳቀስ',
    },
    summary: {
      en: 'Most trips start in Sawla, the zone capital. You can reach it by road from Arba Minch, Wolaita Sodo or Jinka. Ask a local driver which roads need a four-wheel-drive vehicle.',
      am: 'አብዛኞቹ ጉዞዎች የሚጀምሩት ከዞኑ ዋና ከተማ ከሳውላ ነው። ከአርባ ምንጭ፣ ከወላይታ ሶዶ ወይም ከጂንካ በመንገድ መድረስ ይቻላል። የትኞቹ መንገዶች ባለ አራት እግር ተሽከርካሪ እንደሚፈልጉ የአካባቢ ሹፌር ይጠይቁ።',
    },
    keyTakeaways: [
      {
        en: 'If flying to Arba Minch, confirm onward transport to Sawla before booking.',
        am: 'ወደ አርባ ምንጭ የበረራ ትኬት ከመቁረጥዎ በፊት ወደ ሳውላ የሚወስድዎትን መጓጓዣ ያረጋግጡ።',
      },
      {
        en: 'From Wolaita Sodo, ask at the bus station about departures to Sawla and any changes to the route.',
        am: 'ከወላይታ ሶዶ ወደ ሳውላ ስለሚነሱ መኪኖችና የመንገድ ለውጦች መናኸሪያው ላይ ይጠይቁ።',
      },
      {
        en: 'Ask a local driver what vehicle is suitable for the current road conditions.',
        am: 'ለወቅቱ የመንገድ ሁኔታ የሚስማማውን ተሽከርካሪ የአካባቢውን አሽከርካሪ ይጠይቁ።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Flying in, or coming by road',
          am: 'በአውሮፕላን ወይም በመንገድ መምጣት',
        },
        body: {
          en: 'The nearest airports are Arba Minch and Jinka. From either one you continue to Sawla by road. Ask locally how long the drive takes, and plan to travel in daylight.',
          am: 'በቅርብ ያሉት አውሮፕላን ማረፊያዎች አርባ ምንጭና ጂንካ ናቸው። ከሁለቱም ወደ ሳውላ በመንገድ ይቀጥላሉ። ጉዞው ምን ያህል ጊዜ እንደሚወስድ በአካባቢው ይጠይቁ፤ በቀን ብርሃን ለመጓዝ ያቅዱ።',
        },
      },
      {
        heading: {
          en: 'Getting around: minibus or hired car',
          am: 'በዞኑ ውስጥ መንቀሳቀስ፦ በሚኒባስ ወይም በተከራየ መኪና',
        },
        body: {
          en: 'Minibuses run between Sawla and some towns in the zone. Ask at the Sawla bus station about routes and days. For several stops in one day, or for rough roads in the rains, hire a car and a local driver in Sawla.',
          am: 'ሚኒባሶች በሳውላና በዞኑ አንዳንድ ከተሞች መካከል ይሠራሉ። ስለ መስመሮቹና ስለ ቀናቱ በሳውላ መናኸሪያ ይጠይቁ። በአንድ ቀን ብዙ ቦታዎችን ለመጎብኘት ወይም በዝናብ ወቅት ለአስቸጋሪ መንገዶች በሳውላ መኪናና የአካባቢ ሹፌር ይከራዩ።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Avoid driving on mountain roads after dark. Mist and animals on the road make night driving risky.',
      am: 'ከጨለመ በኋላ በተራራ መንገዶች ላይ አይንዱ። ጭጋግና በመንገድ ላይ ያሉ እንስሳት የሌሊት ጉዞን አደገኛ ያደርጉታል።',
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
      en: 'Highland walks and visits to Maze',
      am: 'የደጋ የእግር ጉዞና የማዜ ጉብኝት',
    },
    summary: {
      en: 'Ask about local conditions before walking in the hills or visiting Maze National Park.',
      am: 'በተራራማ አካባቢ ከመጓዝዎ ወይም ማዜ ብሔራዊ ፓርክን ከመጎብኘትዎ በፊት ወቅታዊ ሁኔታውን ይጠይቁ።',
    },
    keyTakeaways: [
      {
        en: 'Ask your guide to describe the terrain before agreeing on a walk.',
        am: 'የእግር ጉዞ ከመወሰንዎ በፊት አስጎብኚዎ ስለ መሬቱ አቀማመጥ እንዲያብራሩልዎ ይጠይቁ።',
      },
      {
        en: 'Check the day and night forecast for each stop.',
        am: 'ለእያንዳንዱ መዳረሻ የቀንና የሌሊት የአየር ሁኔታ ትንበያን ይመልከቱ።',
      },
      {
        en: 'Before you enter Maze National Park, report to the park office and ask whether you need a scout.',
        am: 'ወደ ማዜ ብሔራዊ ፓርክ ከመግባትዎ በፊት በፓርኩ ጽሕፈት ቤት ይመዝገቡ፤ ስካውት ያስፈልግዎት እንደሆነ ይጠይቁ።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Planning a highland walk',
          am: 'የደጋ የእግር ጉዞ ዕቅድ',
        },
        body: {
          en: 'Discuss the route, water, breaks and how to return with a local guide.',
          am: 'ስለ መንገዱ፣ ስለ ውኃ፣ ስለ እረፍትና ስለ መመለሻው ከአስጎብኚዎ ጋር ይነጋገሩ።',
        },
      },
      {
        heading: {
          en: 'Sun and insects in the Maze lowlands',
          am: 'በማዜ ቆላ ፀሐይና ነፍሳት',
        },
        body: {
          en: 'Ask park staff how to prepare for the day and what to bring.',
          am: 'ለዕለቱ እንዴት እንደሚዘጋጁና ምን እንደሚይዙ የፓርኩን ሠራተኞች ይጠይቁ።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Follow the guidance of park staff on where to stand and how far to stay from wildlife.',
      am: 'ከዱር እንስሳት ምን ያህል መራቅና የት መቆም እንዳለብዎት የፓርኩን ሠራተኞች መመሪያ ይከተሉ።',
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
      en: 'Respect, sacred places and photos',
      am: 'አክብሮት፣ የተቀደሱ ቦታዎችና ፎቶ',
    },
    summary: {
      en: 'Many places in Gofa are part of everyday community life, including forests that are kept as sacred places. Ask your guide how to behave, and ask people before you photograph them.',
      am: 'በጎፋ ብዙ ቦታዎች የዕለት ተዕለት የማኅበረሰብ ሕይወት አካል ናቸው፤ እንደ ቅዱስ ቦታ የሚጠበቁ ደኖችም አሉ። እንዴት መሆን እንዳለብዎ አስጎብኚዎን ይጠይቁ፤ ሰዎችን ፎቶ ከማንሳትዎ በፊት ይጠይቁ።',
    },
    keyTakeaways: [
      {
        en: 'Ask before you photograph anyone, especially elders, children and people at work. A local guide can ask for you.',
        am: 'ማንንም ፎቶ ከማንሳትዎ በፊት ይጠይቁ፤ በተለይ አረጋውያንን፣ ልጆችንና በሥራ ላይ ያሉ ሰዎችን። የአካባቢ አስጎብኚ ሊጠይቅልዎ ይችላል።',
      },
      {
        en: 'At heritage sites and sacred forests, stay on the paths and take nothing away, including plants and stones.',
        am: 'በታሪካዊ ስፍራዎችና በተቀደሱ ደኖች በመንገዱ ላይ ይቆዩ፤ ተክልና ድንጋይን ጨምሮ ምንም ነገር አይውሰዱ።',
      },
      {
        en: 'If you are invited to a coffee ceremony, ask your host or guide how to take part.',
        am: 'ለቡና ሥነ ሥርዓት ከተጋበዙ እንዴት እንደሚሳተፉ አስተናጋጅዎን ወይም አስጎብኚዎን ይጠይቁ።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Buying crafts at markets',
          am: 'በገበያ የእጅ ሥራዎችን መግዛት',
        },
        body: {
          en: 'Buy crafts from the people who make them where you can. Ask before you touch work that is still on a loom or a workbench.',
          am: 'በተቻለ መጠን የእጅ ሥራዎችን ከሠሪዎቹ ይግዙ። በሽመና ወይም በሥራ ላይ ያለን ሥራ ከመንካትዎ በፊት ይጠይቁ።',
        },
      },
      {
        heading: {
          en: 'Sacred places and local elders',
          am: 'የተቀደሱ ቦታዎችና የአካባቢ አረጋውያን',
        },
        body: {
          en: 'Some hilltop forests are looked after by local communities under their own customs. Go with a local guide who can introduce you to the people who care for them.',
          am: 'አንዳንድ የኮረብታ ደኖች በአካባቢው ማኅበረሰብ በራሱ ልማድ ይጠበቃሉ። ጠባቂዎቹን ሊያስተዋውቅዎ ከሚችል የአካባቢ አስጎብኚ ጋር ይሂዱ።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Drones are tightly controlled in Ethiopia. Don’t fly one without the permits the authorities require, and never over the national park, government buildings or public gatherings.',
      am: 'በኢትዮጵያ ድሮን በጥብቅ ቁጥጥር ስር ነው። ባለሥልጣናት የሚጠይቁትን ፈቃድ ሳያገኙ አያብሩ፤ በብሔራዊ ፓርኩ፣ በመንግሥት ሕንፃዎች ወይም በሕዝባዊ ስብሰባዎች ላይ ፈጽሞ አያብሩ።',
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
      en: 'Cash, Telebirr and offline planning',
      am: 'ጥሬ ገንዘብ፣ ቴሌብርና ከኢንተርኔት ውጭ የጉዞ ዝግጅት',
    },
    summary: {
      en: 'Before leaving Sawla, check how you can pay and save contact details for your hosts offline.',
      am: 'ከሳውላ ከመውጣትዎ በፊት የክፍያ አማራጮችን ያረጋግጡ። የአስተናጋጆችዎን ስልክ ቁጥር ይመዝግቡ።',
    },
    keyTakeaways: [
      {
        en: 'Ask in Sawla which banks, ATMs and shops take cards or Telebirr. Don’t count on finding an ATM outside the town.',
        am: 'በሳውላ የትኞቹ ባንኮች፣ ኤቲኤሞች (ATM) እና ሱቆች ካርድ ወይም ቴሌብር (Telebirr) እንደሚቀበሉ ይጠይቁ። ከከተማው ውጭ ኤቲኤም እንደሚያገኙ አይጠብቁ።',
      },
      {
        en: 'Outside Sawla, plan to pay in cash (ETB). Carry small notes for markets and local guides.',
        am: 'ከሳውላ ውጭ በጥሬ ገንዘብ (ብር) ለመክፈል ያቅዱ። ለገበያና ለአካባቢ አስጎብኚዎች አነስተኛ ኖቶችን ይያዙ።',
      },
      {
        en: 'Arrange directions with a local guide. The lines on the VisitGofa map are illustrative and cannot be used for navigation.',
        am: 'ከአካባቢው አስጎብኚ ጋር የጉዞ አቅጣጫዎን ያረጋግጡ። በVisitGofa ካርታ ላይ ያሉት መስመሮች ለማሳያ ብቻ ናቸው።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Changing money',
          am: 'ገንዘብ መመንዘር',
        },
        body: {
          en: 'Change foreign money only at a bank and keep the receipt. The USD amounts on VisitGofa use an example rate (1 USD = 125.00 ETB, set on 26 November 2026), not a bank rate.',
          am: 'የውጭ ገንዘብ የሚመነዝሩት በባንክ ብቻ ይሁን፤ ደረሰኙን ያስቀምጡ። በVisitGofa ያሉት የዶላር መጠኖች የባንክ ተመን ሳይሆኑ የምሳሌ ተመን (1 USD = 125.00 ETB፣ ኅዳር 26 ቀን 2026 የተቀመጠ) ይጠቀማሉ።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Carry a charged power bank. Electricity can be unreliable in villages.',
      am: 'ቻርጅ የተደረገ ፓወር ባንክ ይያዙ። በመንደሮች የኤሌክትሪክ አገልግሎት ሊቆራረጥ ይችላል።',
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
      en: 'Packing for the highlands and the lowlands',
      am: 'ለደጋውና ለቆላው የሚያስፈልጉ የጉዞ ቁሳቁሶች',
    },
    summary: {
      en: 'Pack layers you can add or remove as the weather changes.',
      am: 'እንደ አየሩ ሁኔታ ደራርበው ሊለብሷቸው የሚችሉ ልብሶችን ይያዙ።',
    },
    keyTakeaways: [
      {
        en: 'A rain jacket and a warm layer for cool evenings in the highlands.',
        am: 'ለደጋው ቀዝቃዛ ምሽቶች የዝናብ ጃኬትና ሙቀት የሚሰጥ ልብስ።',
      },
      {
        en: 'Walking shoes with a good grip for muddy paths.',
        am: 'ለጭቃማ መንገዶች የማያዳልጥ የእግር ጉዞ ጫማ።',
      },
      {
        en: 'Binoculars for watching wildlife and birds from a distance.',
        am: 'የዱር እንስሳትንና ወፎችን ከርቀት ለመመልከት ባይኖኩላር።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Why you need clothes for two climates',
          am: 'ለሁለት ዓይነት የአየር ጠባይ ልብስ ለምን ያስፈልጋል',
        },
        body: {
          en: 'Weather may vary between the highlands and river valleys. Check the forecast for each stop.',
          am: 'በደጋማ አካባቢዎችና በወንዝ ሸለቆዎች መካከል የአየር ሁኔታ ሊለያይ ይችላል። ለእያንዳንዱ መዳረሻ ትንበያውን ይመልከቱ።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Bring a refillable water bottle, and a filter or purifying tablets.',
      am: 'እንደገና የሚሞላ የውሃ ጠርሙስና ማጣሪያ ወይም የውሃ ማጣሪያ ኪኒኖች ይያዙ።',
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
      en: 'Choosing a local guide and planning a safe visit',
      am: 'የአካባቢ አስጎብኚ መምረጥና ለጉዞ መዘጋጀት',
    },
    summary: {
      en: 'Check guide credentials and availability directly before making plans. The VisitGofa request form is a demo only.',
      am: 'ጉዞዎን ከማቀድዎ በፊት የአስጎብኚውን ዕውቅናና የሥራ ጊዜ በቀጥታ ያረጋግጡ። የVisitGofa ቅጽ ለሙከራ ብቻ ነው።',
    },
    keyTakeaways: [
      {
        en: 'Check current road conditions locally and confirm your meeting point before departure.',
        am: 'ከመነሳትዎ በፊት ስለመንገዱ ሁኔታ በአካባቢው ይጠይቁ፤ የሚገናኙበትንም ቦታ ያረጋግጡ።',
      },
      {
        en: 'Sample listings are for testing only. A receipt does not contact a guide or confirm a booking.',
        am: 'የሙከራ ዝርዝሮች ለማሳያ ብቻ ናቸው። የጥያቄ ቁጥር ማግኘትዎ አስጎብኚ ተገኝቷል ወይም ቦታ ተይዟል ማለት አይደለም።',
      },
    ],
    detailedSections: [
      {
        heading: {
          en: 'Working with local guides and park scouts',
          am: 'ከአካባቢ አስጎብኚዎችና ከፓርክ ስካውቶች ጋር መሥራት',
        },
        body: {
          en: 'A local guide who speaks the local languages can explain what you see and introduce you to people in the villages. Ask the zone’s Tourism Department how to find one.',
          am: 'የአካባቢውን ቋንቋዎች የሚናገር አስጎብኚ የሚያዩትን ሊያስረዳዎና በመንደሮች ካሉ ሰዎች ጋር ሊያስተዋውቅዎ ይችላል። እንዴት ማግኘት እንደሚችሉ የዞኑን ቱሪዝም መምሪያ ይጠይቁ።',
        },
      },
    ],
    safetyOrEtiquetteCallout: {
      en: 'Carry your ID or passport, and keep any park entry receipt with you.',
      am: 'መታወቂያዎን ወይም ፓስፖርትዎን ይያዙ፤ የፓርክ መግቢያ ደረሰኝ ካለዎት አብረው ይያዙ።',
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
      en: 'Rain jacket and bag cover',
      am: 'የዝናብ ጃኬትና የቦርሳ ሽፋን',
    },
    reason: {
      en: 'For rain on highland walks.',
      am: 'በደጋ የእግር ጉዞ ወቅት ለዝናብ።',
    },
  },
  {
    id: 'pack-02-fleece-layer',
    zone: 'highland_cloud_forest',
    priority: 'essential',
    item: {
      en: 'Warm layer',
      am: 'ሙቀት የሚሰጥ ልብስ',
    },
    reason: {
      en: 'Highland evenings can be cold.',
      am: 'የደጋው ምሽቶች ሊቀዘቅዙ ይችላሉ።',
    },
  },
  {
    id: 'pack-03-hiking-boots',
    zone: 'highland_cloud_forest',
    priority: 'essential',
    item: {
      en: 'Walking shoes with a good grip',
      am: 'የማያዳልጥ የእግር ጉዞ ጫማ',
    },
    reason: {
      en: 'For uneven ground on walks.',
      am: 'ባልተስተካከለ መሬት ላይ ለመጓዝ።',
    },
  },
  {
    id: 'pack-04-sun-hat-UPF',
    zone: 'maze_savanna',
    priority: 'essential',
    item: {
      en: 'Sun hat, sunglasses and sunscreen',
      am: 'የፀሐይ ኮፍያ፣ የፀሐይ መነፅርና የፀሐይ መከላከያ ቅባት',
    },
    reason: {
      en: 'For time in the open grasslands at Maze.',
      am: 'በማዜ ሜዳ ላይ ለሚደረግ ጉብኝት።',
    },
  },
  {
    id: 'pack-05-insect-repellent',
    zone: 'maze_savanna',
    priority: 'essential',
    item: {
      en: 'Insect repellent and long sleeves',
      am: 'የነፍሳት መከላከያና ረጅም እጅጌ ልብስ',
    },
    reason: {
      en: 'For early mornings and evenings in the lowlands.',
      am: 'በቆላው ለማለዳና ለምሽት።',
    },
  },
  {
    id: 'pack-06-binoculars',
    zone: 'maze_savanna',
    priority: 'recommended',
    item: {
      en: 'Binoculars',
      am: 'ባይኖኩላር',
    },
    reason: {
      en: 'Watch wildlife from a distance as directed by park staff.',
      am: 'የፓርኩ ሠራተኞች በሚመክሩት ርቀት ሆነው እንስሳትን ይመልከቱ።',
    },
  },
  {
    id: 'pack-07-offline-contacts',
    zone: 'all_zones',
    priority: 'essential',
    item: {
      en: 'Phone with saved contacts and a charged power bank',
      am: 'የአድራሻ ቁጥሮች የተመዘገቡበት ስልክና ቻርጅ ያለው ፓወር ባንክ',
    },
    reason: {
      en: 'To reach your hosts and guide when there is no signal or internet.',
      am: 'ኔትወርክ ወይም ኢንተርኔት በሌለበት አስተናጋጆችዎንና አስጎብኚዎን ለማግኘት።',
    },
  },
  {
    id: 'pack-08-etb-cash',
    zone: 'all_zones',
    priority: 'essential',
    item: {
      en: 'Small notes in Ethiopian Birr (ETB)',
      am: 'አነስተኛ የኢትዮጵያ ብር ኖቶች',
    },
    reason: {
      en: 'For markets, crafts and local guides outside the towns.',
      am: 'ከከተሞች ውጭ ለገበያ፣ ለእጅ ሥራዎችና ለአካባቢ አስጎብኚዎች።',
    },
  },
  {
    id: 'pack-09-water-filter',
    zone: 'all_zones',
    priority: 'recommended',
    item: {
      en: 'Refillable water bottle and filter',
      am: 'እንደገና የሚሞላ የውሃ ጠርሙስና ማጣሪያ',
    },
    reason: {
      en: 'For long walks, without leaving plastic bottles behind.',
      am: 'ለረጅም የእግር ጉዞ፣ የፕላስቲክ ጠርሙስ ሳይጥሉ።',
    },
  },
  {
    id: 'pack-10-modest-shawl',
    zone: 'all_zones',
    priority: 'recommended',
    item: {
      en: 'Scarf and shoes you can slip off',
      am: 'ሻርፕና በቀላሉ የሚወልቅ ጫማ',
    },
    reason: {
      en: 'For churches, sacred places and homes where you are asked to cover up or take off your shoes.',
      am: 'እንዲሸፈኑ ወይም ጫማ እንዲያወልቁ ለሚጠየቁባቸው አብያተ ክርስቲያናት፣ የተቀደሱ ቦታዎችና ቤቶች።',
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
      en: 'Ask your transport provider about connections to Sawla from Arba Minch, Wolaita Sodo or Jinka. Confirm the route and timing locally.',
      am: 'ከአርባ ምንጭ፣ ከወላይታ ሶዶ ወይም ከጂንካ ወደ ሳውላ ስለሚያደርሱ መጓጓዣዎች ይጠይቁ። መንገዱንና የመነሻ ሰዓቱን በአካባቢው ያረጋግጡ።',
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
      en: 'Vehicle needs depend on the exact destination, recent weather and current road conditions. Confirm with a local driver before arranging transport.',
      am: 'የተሽከርካሪ ምርጫ እንደ መዳረሻው፣ እንደ ወቅቱ አየርና እንደ መንገድ ሁኔታ ይለያያል። መጓጓዣ ከመያዝዎ በፊት ከአካባቢው አሽከርካሪ ጋር ያረጋግጡ።',
    },
  },
  {
    id: 'faq-03-photography-consent',
    topic: 'cultural_etiquette',
    question: {
      en: 'Can I take photos of people and markets in Gofa Zone?',
      am: 'በጎፋ ዞን የሰዎችንና የገበያዎችን ፎቶ ማንሳት እችላለሁ?',
    },
    answer: {
      en: 'Ask before you photograph anyone up close. A local guide can ask for you in the local language. Don’t fly a drone without the permits the authorities require.',
      am: 'ማንንም በቅርበት ፎቶ ከማንሳትዎ በፊት ይጠይቁ። የአካባቢ አስጎብኚ በአካባቢው ቋንቋ ሊጠይቅልዎ ይችላል። ባለሥልጣናት የሚጠይቁትን ፈቃድ ሳያገኙ ድሮን አያብሩ።',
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
      en: 'Ask in Sawla about banks, ATMs and Telebirr. Outside the towns, plan to pay in cash with small notes.',
      am: 'ስለ ባንኮች፣ ኤቲኤሞችና ቴሌብር በሳውላ ይጠይቁ። ከከተሞች ውጭ በአነስተኛ ኖቶች በጥሬ ገንዘብ ለመክፈል ያቅዱ።',
    },
  },
  {
    id: 'faq-05-best-season',
    topic: 'altitude_and_health',
    question: {
      en: 'When is a good time to visit Gofa Zone?',
      am: 'ጎፋ ዞንን ለመጎብኘት ጥሩ ጊዜ መቼ ነው?',
    },
    answer: {
      en: 'October to February is usually the driest time and the easiest for walking. March to May is greener, with some rain. For Gaze Masqala, the Gofa new year, ask the zone’s Tourism Department for this year’s dates. Check the weather and roads before you go.',
      am: 'ከጥቅምት እስከ የካቲት ብዙ ጊዜ በጣም ደረቅ ጊዜ ሲሆን ለእግር ጉዞ ይቀላል። ከመጋቢት እስከ ግንቦት የበለጠ አረንጓዴ ሲሆን አንዳንድ ዝናብ አለ። ለጎፋ አዲስ ዓመት ለጋዜ ማስቃላ የዘንድሮውን ቀን የዞኑን ቱሪዝም መምሪያ ይጠይቁ። ከመሄድዎ በፊት የአየር ሁኔታንና መንገዶችን ያረጋግጡ።',
    },
  },
  {
    id: 'faq-06-sample-records-and-fx',
    topic: 'bureau_and_safety',
    question: {
      en: 'Are the listings and trip costs on VisitGofa real prices?',
      am: 'በVisitGofa ያሉት ዝርዝሮችና የጉዞ ወጪዎች እውነተኛ ዋጋዎች ናቸው?',
    },
    answer: {
      en: 'No. Listings marked as samples are only examples, and trip costs are rough planning estimates using an example rate (1 USD = 125.00 ETB, set on 26 November 2026).',
      am: 'አይደሉም። የሙከራ ተብለው የተለዩ ዝርዝሮች ምሳሌዎች ብቻ ናቸው፤ የጉዞ ወጪዎች የምሳሌ ተመን (1 USD = 125.00 ETB፣ ኅዳር 26 ቀን 2026 የተቀመጠ) የሚጠቀሙ ግምቶች ናቸው።',
    },
  },
]

export function getPracticalGuideBySlug(
  slug: string,
): GofaPracticalGuide | undefined {
  return GOFA_PRACTICAL_GUIDES.find((g) => g.slug === slug)
}
