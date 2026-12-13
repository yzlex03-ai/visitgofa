import type { AppLocale } from '@/i18n/routing'

export type CategorySlug = 'nature' | 'culture' | 'history' | 'adventure' | 'experiences'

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
  // These are broad area centres for orientation, never trailheads or entrances.
  sources: Array<{ label: string; url: string; indexed?: boolean }>
  reviewedOn: string
  satellite?: {
    src: string
    tile: '37NBG' | '37NBH'
    caption: BilingualText
    alt: BilingualText
  }
  coordinates?: {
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
    subtitle: { en: 'Grasslands, forests and farms', am: 'የሣር ሜዳዎች፣ ደኖችና እርሻዎች' },
    description: {
      en: 'Explore the grasslands of Maze National Park and the changing landscape of Melo Koza.',
      am: 'የማዜ ብሔራዊ ፓርክን የሣር ሜዳዎችና የመሎ ኮዛን የመሬት ገጽታ ይተዋወቁ።',
    },
    accentColor: '#1B5E3F',
    highlightStat: { en: 'Maze and Melo Koza', am: 'ማዜና መሎ ኮዛ' },
  },
  {
    slug: 'culture',
    title: {
      en: 'Living Culture',
      am: 'ሕያው ባህል',
    },
    subtitle: { en: 'The languages of Gofa and Oyda', am: 'የጎፋና የኦይዳ ቋንቋዎች' },
    description: {
      en: 'Learn about Oyda through its language and the people who speak it. Ask a host before joining a community event.',
      am: 'ኦይዳን በቋንቋዋና በተናጋሪዎቿ ይተዋወቁ። በማኅበረሰቡ ዝግጅት ከመሳተፍዎ በፊት አስተናጋጅዎን ይጠይቁ።',
    },
    accentColor: '#B45309',
    highlightStat: { en: 'Language and community', am: 'ቋንቋና ማኅበረሰብ' },
  },
  {
    slug: 'history',
    title: {
      en: 'Historical Heritage',
      am: 'ታሪካዊ ቅርሶች',
    },
    subtitle: { en: 'The kingdom of Gofa', am: 'የጎፋ መንግሥት' },
    description: {
      en: 'Read about Lote, the royal court and the customary system of Woga.',
      am: 'ስለ ሎቴ፣ ስለ ንጉሣዊው መንበርና ስለ ዎጋ ባህላዊ ሥርዓት ያንብቡ።',
    },
    accentColor: '#7C2D12',
    highlightStat: { en: 'History and oral traditions', am: 'ታሪክና የቃል ትውፊት' },
  },
  {
    slug: 'adventure',
    title: {
      en: 'Trekking & Adventure',
      am: 'የእግር ጉዞ እና ጀብዱ',
    },
    subtitle: { en: 'Explore Geze Gofa', am: 'ገዜ ጎፋን ይተዋወቁ' },
    description: {
      en: 'Start in Bulki and check local access before planning excursions around the district.',
      am: 'ከቡልቂ ይጀምሩ። በወረዳው ውስጥ ጉዞ ከማቀድዎ በፊት የመንገድ ሁኔታን ያረጋግጡ።',
    },
    accentColor: '#11422B',
    highlightStat: { en: 'Bulki and its surroundings', am: 'ቡልቂና አካባቢዋ' },
  },
  {
    slug: 'experiences',
    title: {
      en: 'Local Experiences',
      am: 'የአካባቢ ተሞክሮዎች',
    },
    subtitle: { en: 'A market visit in Sawla', am: 'የሳውላ ገበያ ጉብኝት' },
    description: {
      en: 'Find out what is in season and ask sellers about the crops grown around Sawla.',
      am: 'በወቅቱ ስለሚገኙና በሳውላ አካባቢ ስለሚበቅሉ ሰብሎች ነጋዴዎችን ይጠይቁ።',
    },
    accentColor: '#92400E',
    highlightStat: { en: 'Town and market', am: 'ከተማና ገበያ' },
  },
]

export const GOFA_DESTINATIONS: GofaDestination[] = [
  {
    slug: 'sawla-highland-skyline-and-market',
    category: 'experiences',
    woreda: {
      en: 'Sawla',
      am: 'ሳውላ',
    },
    title: {
      en: 'Sawla town and market',
      am: 'ሳውላ ከተማና ገበያ',
    },
    tagline: {
      en: 'A starting point for exploring Gofa',
      am: 'ጎፋን ለማወቅ መነሻ ከተማ',
    },
    summary: {
      en: 'Sawla is the administrative centre of Gofa Zone. If you are planning several stops, start here by asking about local transport and market days.',
      am: 'ሳውላ የጎፋ ዞን የአስተዳደር ማዕከል ናት። ብዙ ቦታዎችን ለመጎብኘት ካሰቡ ስለ አካባቢው መጓጓዣና የገበያ ቀናት ከዚህ ጀምረው ይጠይቁ።',
    },
    story: [
      {
        en: 'The agricultural research centre in Sawla works across Gofa and neighbouring areas. At the market, ask a trader which produce comes from nearby farms and what changes with the season.',
        am: 'በሳውላ የሚገኘው የግብርና ምርምር ማዕከል በጎፋና በአጎራባች አካባቢዎች ይሠራል። ገበያ ሲሄዱ የትኞቹ ምርቶች ከአካባቢው እርሻዎች እንደሚመጡና እንደ ወቅቱ ምን እንደሚለዋወጥ ነጋዴዎቹን ይጠይቁ።',
      },
    ],
    highlights: [
      {
        en: 'Town life and seasonal produce',
        am: 'የከተማ ሕይወትና ወቅታዊ ምርቶች',
      },
    ],
    activities: [
      {
        en: 'Arrange a market walk with a local host.',
        am: 'ከአካባቢው አስተናጋጅ ጋር ገበያውን ይጎብኙ።',
      },
    ],
    practicalTips: [
      {
        en: 'Check the trading day and ask permission before taking portraits.',
        am: 'የገበያውን ቀን ያረጋግጡ። የሰዎችን ፎቶ ከማንሳትዎ በፊት ፈቃዳቸውን ይጠይቁ።',
      },
    ],
    reviewedOn: '2026-12-13',
    sources: [
      {
        label: 'Sawla town study · PMC13276040',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13276040/',
      },
      {
        label: 'South Ethiopia Agricultural Research Institute · Sawulla',
        url: 'https://seari.gov.et/sawulla/',
        indexed: true,
      },
    ],
    coordinates: { lat: 6.3, lng: 36.883 },
    satellite: {
      src: '/destinations/sawla.webp',
      tile: '37NBH',
      caption: { en: 'Sawla and the surrounding farmland', am: 'ሳውላና በዙሪያዋ ያሉ እርሻዎች' },
      alt: {
        en: 'Roads converge on the built-up area of Sawla.',
        am: 'መንገዶች በሳውላ ከተማ መሃል ሲገናኙ።',
      },
    },
    heroGradient: 'linear-gradient(135deg, #11422B 0%, #1B5E3F 55%, #B45309 100%)',
    featured: true,
  },
  {
    slug: 'bulki-and-gezei-gofa-cloud-ridges',
    category: 'adventure',
    woreda: {
      en: 'Geze Gofa',
      am: 'ገዜ ጎፋ',
    },
    title: {
      en: 'Bulki and Geze Gofa',
      am: 'ቡልቂና ገዜ ጎፋ',
    },
    tagline: {
      en: 'A town, a cave and a waterfall',
      am: 'ከተማ፣ ዋሻና ፏፏቴ',
    },
    summary: {
      en: 'Bulki is the administrative centre of Geze Gofa district. Ask here about places to visit outside the town.',
      am: 'ቡልቂ የገዜ ጎፋ ወረዳ የአስተዳደር ማዕከል ናት። ከከተማዋ ውጭ ስለሚገኙ የጉብኝት ቦታዎች እዚሁ ይጠይቁ።',
    },
    story: [
      {
        en: 'The regional tourism bureau describes a cave and Zigo waterfall beside one another in Gore Oda kebele. The map marks Bulki. A guide can help check whether a visit to Gore Oda is possible.',
        am: 'የክልሉ ቱሪዝም ቢሮ በጎሬ ኦዳ ቀበሌ አንድ ዋሻና የዚጎ ፏፏቴ ጎን ለጎን እንደሚገኙ ይገልጻል። በካርታው ላይ የተመለከተችው ቡልቂ ናት። ጎሬ ኦዳን መጎብኘት እንደሚቻል ከአስጎብኚ ጋር ያረጋግጡ።',
      },
    ],
    highlights: [
      {
        en: 'Gore Oda cave and waterfall',
        am: 'የጎሬ ኦዳ ዋሻና ፏፏቴ',
      },
    ],
    activities: [
      {
        en: 'Ask about a guided outing from Bulki.',
        am: 'ከቡልቂ ስለሚጀምር የአስጎብኚ አገልግሎት ይጠይቁ።',
      },
    ],
    practicalTips: [
      {
        en: 'Confirm access, permission and the return journey first.',
        am: 'የመግቢያ ፈቃድን፣ የመንገዱን ሁኔታና የመመለሻ መጓጓዣን ቀድመው ያረጋግጡ።',
      },
    ],
    reviewedOn: '2026-12-13',
    sources: [
      {
        label: 'Global Journal of Management and Business Research · Geze Gofa',
        url: 'https://journalofbusiness.org/index.php/GJMBR/article/download/2088/6-An-Empirical-Analysis_html?inline=1',
      },
      {
        label: 'South Ethiopia Tourism Bureau · Gore Gojo Seli and Zigo',
        url: 'https://setourismbureau.gov.et/gore-gojo-seli-cave-zigo-waterfall/',
        indexed: true,
      },
    ],
    coordinates: { lat: 6.282, lng: 36.811 },
    satellite: {
      src: '/destinations/bulki.webp',
      tile: '37NBG',
      caption: { en: 'Bulki in Geze Gofa', am: 'ቡልቂ በገዜ ጎፋ' },
      alt: {
        en: 'Bulki between two green valleys, seen from above.',
        am: 'በሁለት አረንጓዴ ሸለቆዎች መካከል የምትገኘው ቡልቂ ከላይ ስትታይ።',
      },
    },
    heroGradient: 'linear-gradient(135deg, #0F172A 0%, #11422B 55%, #1B5E3F 100%)',
    featured: true,
  },
  {
    slug: 'maze-valley-wildlife-corridor-zala',
    category: 'nature',
    woreda: {
      en: 'Maze area',
      am: 'የማዜ አካባቢ',
    },
    title: {
      en: 'Maze National Park',
      am: 'ማዜ ብሔራዊ ፓርክ',
    },
    tagline: {
      en: 'Grassland habitat of Swayne’s hartebeest',
      am: 'የስዌይን ቆርኬ መኖሪያ የሆነው የሣር ሜዳ',
    },
    summary: {
      en: 'Maze National Park in southern Ethiopia protects Swayne’s hartebeest. Its habitats include grasslands, bushland and forest along the rivers.',
      am: 'በደቡብ ኢትዮጵያ የሚገኘው ማዜ ብሔራዊ ፓርክ ለስዌይን ቆርኬ ጥበቃ ያደርጋል። በፓርኩ ውስጥ የሣር ሜዳዎች፣ ቁጥቋጦዎችና በወንዞች ዳርቻ የሚገኙ ደኖች አሉ።',
    },
    story: [
      {
        en: 'Researchers studying where hartebeest feed found a preference for short grass. Ask a ranger how the grassland changes through the seasons. Wildlife sightings vary.',
        am: 'የቆርኬዎቹን የግጦሽ ምርጫ ያጠኑ ተመራማሪዎች አጭር ሣር እንደሚመርጡ ደርሰውበታል። ሜዳው በየወቅቱ እንዴት እንደሚለዋወጥ የፓርኩን ጠባቂ ይጠይቁ። እንስሳቱን ሁልጊዜ ማየት ላይቻል ይችላል።',
      },
    ],
    highlights: [
      {
        en: 'Grasslands and riverine woodland',
        am: 'የሣር ሜዳዎችና የወንዝ ዳር ደን',
      },
    ],
    activities: [
      {
        en: 'Arrange wildlife viewing with park staff.',
        am: 'ከፓርኩ ሠራተኞች ጋር የዱር እንስሳት ጉብኝት ያቅዱ።',
      },
    ],
    practicalTips: [
      {
        en: 'Ask the park about the current entrance, permits and guiding requirements. The pin shows the wider area.',
        am: 'የመግቢያ ቦታን፣ ፈቃድንና የአስጎብኚ መስፈርቶችን ከፓርኩ ያረጋግጡ። የካርታው ምልክት አጠቃላይ አካባቢውን ያሳያል።',
      },
    ],
    reviewedOn: '2026-12-13',
    sources: [
      {
        label: 'Tamrat et al. · BMC Ecology · Maze habitat study',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6986001/',
      },
    ],
    coordinates: { lat: 6.41667, lng: 37.23333 },
    satellite: {
      src: '/destinations/maze.webp',
      tile: '37NBH',
      caption: { en: 'Maze National Park area', am: 'የማዜ ብሔራዊ ፓርክ አካባቢ' },
      alt: {
        en: 'A winding strip of vegetation across the Maze landscape.',
        am: 'በማዜ አካባቢ ጠመዝማዛ መስመር የሚሠሩ ዕፅዋት።',
      },
    },
    heroGradient: 'linear-gradient(135deg, #7C2D12 0%, #B45309 50%, #1B5E3F 100%)',
    featured: true,
  },
  {
    slug: 'melo-koza-omo-gorge-escarpment',
    category: 'nature',
    woreda: {
      en: 'Melo Koza',
      am: 'መሎ ኮዛ',
    },
    title: {
      en: 'Melo Koza and Toba',
      am: 'መሎ ኮዛና ቶባ',
    },
    tagline: {
      en: 'Farmland, forest and a twin waterfall',
      am: 'እርሻ፣ ደንና መንታ ፏፏቴ',
    },
    summary: {
      en: 'In Melo Koza district, sesame and maize farms share the landscape with natural forest.',
      am: 'በመሎ ኮዛ ወረዳ ከሰሊጥና ከበቆሎ እርሻዎች ጎን የተፈጥሮ ደኖች ይገኛሉ።',
    },
    story: [
      {
        en: 'The regional tourism bureau lists Turmo Cave and a twin waterfall in Toba kebele. Ask about access to each site separately. The district view below cannot be used to find the cave.',
        am: 'የክልሉ ቱሪዝም ቢሮ በቶባ ቀበሌ የቱርሞ ዋሻና መንታ ፏፏቴ እንደሚገኙ ይገልጻል። የእያንዳንዱን ቦታ የመግቢያ ሁኔታ ይጠይቁ። የወረዳውን ምስል የዋሻውን አቅጣጫ ለማግኘት አይጠቀሙበት።',
      },
    ],
    highlights: [
      {
        en: 'The landscape around Toba',
        am: 'የቶባ አካባቢ ገጽታ',
      },
    ],
    activities: [
      {
        en: 'Discuss the waterfall with a local guide.',
        am: 'ስለ ፏፏቴው ከአካባቢው አስጎብኚ ጋር ይነጋገሩ።',
      },
    ],
    practicalTips: [
      {
        en: 'Check conditions and permission with the district tourism office.',
        am: 'የጉብኝት ሁኔታንና ፈቃድን ከወረዳው ቱሪዝም ጽሕፈት ቤት ያረጋግጡ።',
      },
    ],
    reviewedOn: '2026-12-13',
    sources: [
      {
        label: 'Earth · Land use in Melokoza district',
        url: 'https://doi.org/10.3390/earth7010023',
      },
      {
        label: 'South Ethiopia Tourism Bureau · Toba Turmo',
        url: 'https://setourismbureau.gov.et/toba-turmo-cave-twin-waterfall/',
        indexed: true,
      },
    ],
    coordinates: { lat: 6.465, lng: 36.612 },
    satellite: {
      src: '/destinations/melo.webp',
      tile: '37NBH',
      caption: { en: 'Melo Koza district', am: 'መሎ ኮዛ ወረዳ' },
      alt: {
        en: 'A patchwork of fields between green ridges in Melo Koza.',
        am: 'በመሎ ኮዛ አረንጓዴ ኮረብቶች መካከል የሚታዩ እርሻዎች።',
      },
    },
    heroGradient: 'linear-gradient(135deg, #11422B 0%, #0F172A 60%, #7C2D12 100%)',
    featured: true,
  },
  {
    slug: 'oyda-cultural-villages-and-terraces',
    category: 'culture',
    woreda: {
      en: 'Oyda',
      am: 'ኦይዳ',
    },
    title: {
      en: 'Oyda language and community',
      am: 'የኦይዳ ቋንቋና ማኅበረሰብ',
    },
    tagline: {
      en: 'A language of the Omotic family',
      am: 'ከኦሞቲክ ቋንቋ ቤተሰብ አንዱ',
    },
    summary: {
      en: 'Oyda is both the name of a district and a language. Many people who speak Oyda also speak Gofa.',
      am: 'ኦይዳ የወረዳና የቋንቋ ስም ነው። ብዙ የኦይዳ ቋንቋ ተናጋሪዎች ጎፋኛም ይናገራሉ።',
    },
    story: [
      {
        en: 'The DOBES language documentation project places Oyda in the Ometo branch of the Omotic family. The regional tourism bureau describes Sa’a Gulla, also called Jawsha, as a mountain of cultural importance in the district.',
        am: 'የDOBES የቋንቋ ጥናት ፕሮጀክት ኦይዳን በኦሞቲክ ቤተሰብ ውስጥ በኦሜቶ ቅርንጫፍ ይመድባል። የክልሉ ቱሪዝም ቢሮ ጃውሻ በመባልም የሚታወቀው የሳዓ ጉላ ተራራ ለአካባቢው ማኅበረሰብ ባህላዊ ፋይዳ እንዳለው ይገልጻል።',
      },
    ],
    highlights: [
      {
        en: 'Oyda and its neighbouring languages',
        am: 'ኦይዳና አጎራባች ቋንቋዎች',
      },
    ],
    activities: [
      {
        en: 'Ask a host to teach you a greeting in Oyda.',
        am: 'አስተናጋጅዎ በኦይዳ ቋንቋ ሰላምታ እንዲያስተምሩዎት ይጠይቁ።',
      },
    ],
    practicalTips: [
      {
        en: 'Arrange visits by invitation and ask before making recordings.',
        am: 'በግብዣ ይጎብኙ። ድምፅ ወይም ምስል ከመቅዳትዎ በፊት ፈቃድ ይጠይቁ።',
      },
    ],
    reviewedOn: '2026-12-13',
    sources: [
      {
        label: 'DOBES · Documentation of the Oyda language',
        url: 'https://dobes.mpi.nl/projects/oyda/language/',
      },
      {
        label: 'South Ethiopia Tourism Bureau · Sa’a Gulla',
        url: 'https://setourismbureau.gov.et/mount-saa-gulla-jawsha/',
        indexed: true,
      },
    ],
    coordinates: { lat: 6.2, lng: 36.8 },
    satellite: {
      src: '/destinations/oyda.webp',
      tile: '37NBG',
      caption: { en: 'Oyda district', am: 'ኦይዳ ወረዳ' },
      alt: {
        en: 'Fields and wooded slopes in Oyda seen from above.',
        am: 'በኦይዳ የሚገኙ እርሻዎችና በዛፍ የተሸፈኑ ተዳፋቶች ከላይ ሲታዩ።',
      },
    },
    heroGradient: 'linear-gradient(135deg, #B45309 0%, #7C2D12 55%, #0F172A 100%)',
    featured: true,
  },
  {
    slug: 'ancient-gofa-royal-hilltop-heritage',
    category: 'history',
    woreda: {
      en: 'Gofa Zone',
      am: 'ጎፋ ዞን',
    },
    title: {
      en: 'The kingdom of Gofa',
      am: 'የጎፋ መንግሥት',
    },
    tagline: {
      en: 'The royal court at Lote',
      am: 'የሎቴ ንጉሣዊ መንበር',
    },
    summary: {
      en: 'Ethiopia’s Grade 11 history module identifies Lote as the seat of the Gofa royal court. It describes farming and livestock keeping as central to the kingdom’s economy.',
      am: 'የኢትዮጵያ የ11ኛ ክፍል የታሪክ መማሪያ ሞጁል ሎቴ የጎፋ ነገሥታት መቀመጫ እንደነበረች ይገልጻል። እርሻና እንስሳት እርባታ የመንግሥቱ ኢኮኖሚ መሠረት ነበሩ።',
    },
    story: [
      {
        en: 'The account uses the titles Kawo and Kati and describes a customary legal system called Woga. The exact site and public access to the court have yet to be confirmed.',
        am: 'ሞጁሉ ካዎ እና ካቲ የሚሉ ማዕረጎችንና ዎጋ የተባለውን ባህላዊ የሕግ ሥርዓት ይጠቅሳል። የመንበሩ ትክክለኛ ቦታና ለጎብኚዎች ክፍት መሆኑ ገና አልተረጋገጠም።',
      },
    ],
    highlights: [
      {
        en: 'Woga and the history of local government',
        am: 'ዎጋና የአካባቢው የአስተዳደር ታሪክ',
      },
    ],
    activities: [
      {
        en: 'Ask a historian about oral accounts of Lote.',
        am: 'ስለ ሎቴ የቃል ትውፊቶች የታሪክ አዋቂን ይጠይቁ።',
      },
    ],
    practicalTips: [
      {
        en: 'Ask the local culture office which sites can be visited.',
        am: 'የትኞቹን ቦታዎች መጎብኘት እንደሚቻል የአካባቢውን ባህል ጽሕፈት ቤት ይጠይቁ።',
      },
    ],
    reviewedOn: '2026-12-13',
    sources: [
      {
        label: 'Grade 11 History · Module 2 · The kingdom of Gofa (PDF, p. 103)',
        url: 'https://endf.et/wp-content/uploads/2025/04/History-G11-M2.pdf#page=103',
      },
    ],
    heroGradient: 'linear-gradient(135deg, #0F172A 0%, #7C2D12 55%, #B45309 100%)',
    featured: true,
  },
]

export type MappedDestination = GofaDestination & { coordinates: { lat: number; lng: number } }

export const MAPPED_DESTINATIONS = GOFA_DESTINATIONS.filter(
  (destination): destination is MappedDestination => Boolean(destination.coordinates),
)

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
