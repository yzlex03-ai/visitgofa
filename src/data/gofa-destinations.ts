import type { AppLocale } from '@/i18n/routing'
import { CLOTH } from '../lib/cloth-colours'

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
  // The category's map pin colour, from the cloth palette.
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
  // The same place in Wikipedia, so search engines and AI assistants can tell
  // which place this is. Not a source of this guide's facts, and listed only
  // where the article is plainly about this place (checked Dec 29, 2026).
  sameAs?: Array<{ label: string; url: string }>
  reviewedOn: string
  satellite?: {
    src: keyof typeof import('./satellite-sources.json')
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
  featured: boolean
  // Optional facts. Leave a field out rather than guess; list it in toConfirm instead.
  facts?: {
    bestSeason?: BilingualText
    access?: BilingualText
    fee?: BilingualText
    timeToAllow?: BilingualText
  }
  // Things nobody has checked yet, shown to visitors as a list.
  toConfirm?: BilingualText[]
  // Added from the zone's posts and videos, with location still being checked.
  addedFromZoneSources?: boolean
  // Videos play through YouTube's own player, which keeps the owner's credit.
  videos?: GofaVideo[]
  // A 360° photo tour, once one has been shot with permission.
  tour360?: {
    url: string
    title: BilingualText
    credit: string
  }
}

export interface GofaVideo {
  youtubeId: string
  title: BilingualText
  channel: string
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
    accentColor: CLOTH.greenDeep,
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
    accentColor: CLOTH.redDeep,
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
    accentColor: CLOTH.redDarker,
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
    accentColor: CLOTH.green,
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
    accentColor: CLOTH.ink,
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
      { en: 'A town with five gates, as the Tourism Department describes it', am: 'የቱሪዝም መምሪያው እንደሚገልጻት አምስት በሮች ያሏት ከተማ' },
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
    reviewedOn: '2026-12-22',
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
      { label: 'Gofa Zone Tourism Department · Sawla, 20 Jun 2026', url: 'https://www.facebook.com/story.php?story_fbid=122120898297250962&id=61587528870161' },
    ],
    sameAs: [{ label: 'Wikipedia · Sawla', url: 'https://en.wikipedia.org/wiki/Sawla' }],
    coordinates: { lat: 6.3, lng: 36.883 },
    satellite: {
      src: '/destinations/sawla.webp',
      caption: { en: 'Sawla and the surrounding farmland', am: 'ሳውላና በዙሪያዋ ያሉ እርሻዎች' },
      alt: {
        en: 'Roads converge on the built-up area of Sawla.',
        am: 'መንገዶች በሳውላ ከተማ መሃል ሲገናኙ።',
      },
    },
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
      {
        en: 'The Tourism Department describes Kambo protected forest and the Mindire wetland in Kambo and Mindire kebeles of Geze Gofa woreda, near Bulki and 35 km from Sawla. It puts the forest at 2,200 to 2,800 metres above sea level, with trees such as koso, tsid, eresa, berbera, womba and bula, and wild animals and birds. The Mindire wetland is a water source for the community and matters for farming and livestock.',
        am: 'የቱሪዝም መምሪያው የካምቦ ጥብቅ ደንና የሚንዲሬ ረግረግ መሬት በገዜ ጎፋ ወረዳ በካምቦና ሚንዲሬ ቀበሌያት፣ በቡልቂ አቅራቢያና ከሳውላ 35 ኪሎ ሜትር ርቆ እንደሚገኙ ይገልጻል። ደኑ ከባሕር ጠለል በላይ ከ2,200 እስከ 2,800 ሜትር ከፍታ ላይ የሚገኝ ሲሆን እንደ ኮሶ፣ ጽድ፣ እሬሳ፣ በርበራ፣ ዎንባና ቡላ ያሉ ዛፎች እንዲሁም የዱር እንስሳትና አእዋፍ አሉት። የሚንዲሬ ረግረግ መሬት ለማኅበረሰቡ የውሃ ምንጭና ለግብርናና ለእንስሳት እርባታ ጠቃሚ ነው።',
      },
    ],
    highlights: [
      {
        en: 'Gore Oda cave and waterfall',
        am: 'የጎሬ ኦዳ ዋሻና ፏፏቴ',
      },
      { en: 'Kambo protected forest and the Mindire wetland', am: 'የካምቦ ጥብቅ ደንና የሚንዲሬ ረግረግ መሬት' },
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
    toConfirm: [
      { en: 'The size of Kambo forest: the department’s posts give 48.05 hectares and about 1,000 hectares', am: 'የካምቦ ደን ስፋት፦ የመምሪያው ልጥፎች 48.05 ሄክታርና ወደ 1,000 ሄክታር ይላሉ' },
    ],
    reviewedOn: '2026-12-22',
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
      { label: 'Gofa Zone Tourism Department · Kambo forest and Mindire wetland, 7 Apr 2026', url: 'https://www.facebook.com/story.php?story_fbid=122112718863250962&id=61587528870161' },
    ],
    coordinates: { lat: 6.282, lng: 36.811 },
    satellite: {
      src: '/destinations/bulki.webp',
      caption: { en: 'Bulki in Geze Gofa', am: 'ቡልቂ በገዜ ጎፋ' },
      alt: {
        en: 'Bulki between two green valleys, seen from above.',
        am: 'በሁለት አረንጓዴ ሸለቆዎች መካከል የምትገኘው ቡልቂ ከላይ ስትታይ።',
      },
    },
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
      {
        en: 'Bilbo Fil Wuha is part of Maze National Park, in Zala woreda. In December 2026 the Tourism Department reported a field visit there about building a tourist lodge.',
        am: 'ብልቦ ፊል ውሃ በዛላ ወረዳ የሚገኝ የማዜ ብሔራዊ ፓርክ አካል ነው። በታኅሣሥ 2019 ዓ.ም. የቱሪዝም መምሪያው በዚያ የቱሪስት ሎጅ ለመገንባት የመስክ ምልከታ መደረጉን ዘግቧል።',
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
    reviewedOn: '2026-12-22',
    sources: [
      {
        label: 'Tamrat et al. · BMC Ecology · Maze habitat study',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6986001/',
      },
      { label: 'Gofa Zone Tourism Department · Bilbo Fil Wuha, 17 Dec 2026', url: 'https://www.facebook.com/story.php?story_fbid=122139065673250962&id=61587528870161' },
    ],
    sameAs: [{ label: 'Wikipedia · Maze National Park', url: 'https://en.wikipedia.org/wiki/Maze_National_Park' }],
    coordinates: { lat: 6.41667, lng: 37.23333 },
    satellite: {
      src: '/destinations/maze.webp',
      caption: { en: 'Maze National Park area', am: 'የማዜ ብሔራዊ ፓርክ አካባቢ' },
      alt: {
        en: 'A winding strip of vegetation across the Maze landscape.',
        am: 'በማዜ አካባቢ ጠመዝማዛ መስመር የሚሠሩ ዕፅዋት።',
      },
    },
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
    reviewedOn: '2026-12-22',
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
      { label: 'Gofa Zone Tourism Department · Toba Turmo cave and twin waterfall, 27 Nov 2026', url: 'https://www.facebook.com/story.php?story_fbid=122137075983250962&id=61587528870161' },
    ],
    coordinates: { lat: 6.465, lng: 36.612 },
    satellite: {
      src: '/destinations/melo.webp',
      caption: { en: 'Melo Koza district', am: 'መሎ ኮዛ ወረዳ' },
      alt: {
        en: 'A patchwork of fields between green ridges in Melo Koza.',
        am: 'በመሎ ኮዛ አረንጓዴ ኮረብቶች መካከል የሚታዩ እርሻዎች።',
      },
    },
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
      caption: { en: 'Oyda district', am: 'ኦይዳ ወረዳ' },
      alt: {
        en: 'Fields and wooded slopes in Oyda seen from above.',
        am: 'በኦይዳ የሚገኙ እርሻዎችና በዛፍ የተሸፈኑ ተዳፋቶች ከላይ ሲታዩ።',
      },
    },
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
    featured: true,
  },
  // Added 19 Dec 2026 from the Gofa Zone Tourism Department's Facebook page and
  // Gofa TV, with the Communication Office's permission. Locations not yet checked.
  {
    slug: 'kawucha-protected-forest',
    category: 'nature',
    woreda: { en: 'Galma', am: 'ገልማ' },
    title: { en: 'Kawucha protected forest', am: 'የካውቻ ጥብቅ ደን' },
    tagline: { en: 'A protected forest near Galma', am: 'በገልማ አቅራቢያ የሚገኝ ጥብቅ ደን' },
    summary: {
      en: 'Kawucha is one of Gofa Zone’s protected forests. Gofa TV and the zone’s Tourism Department place it in the Galma town administration and describe it as a natural tourism site.',
      am: 'ካውቻ ከጎፋ ዞን ጥብቅ ደኖች አንዱ ነው። ጎፋ ቴሌቪዥንና የዞኑ ቱሪዝም መምሪያ በገልማ ከተማ አስተዳደር ውስጥ እንደሚገኝና የተፈጥሮ የቱሪዝም መዳረሻ እንደሆነ ይገልጻሉ።',
    },
    story: [
      {
        en: 'Gofa TV’s 10-minute film follows a small group along a stone path through thick forest.',
        am: 'የጎፋ ቴሌቪዥን የ10 ደቂቃ ፊልም ጥቂት ሰዎች ጥቅጥቅ ባለ ደን ውስጥ በድንጋይ መንገድ ሲጓዙ ያሳያል።',
      },
      {
        en: 'The Tourism Department places Kawucha forest and its waterfall in Galma woreda, 15 km east of Sawla. It says the forest covers 300 hectares and is home to many kinds of wild animals and birds.',
        am: 'የቱሪዝም መምሪያው የቃውጫ ደንና ፏፏቴ በገልማ ወረዳ ከሳውላ ከተማ በስተምሥራቅ 15 ኪሎ ሜትር ርቆ እንደሚገኝ ይገልጻል። ደኑ 300 ሄክታር የሚሸፍን ሲሆን የተለያዩ የዱር እንስሳትና የአእዋፍ ዝርያዎች መኖሪያ እንደሆነ ይናገራል።',
      },
    ],
    highlights: [
      { en: 'Thick natural forest', am: 'ጥቅጥቅ ያለ የተፈጥሮ ደን' },
      { en: 'A stone footpath through the trees', am: 'በዛፎቹ መካከል የሚያልፍ የድንጋይ የእግር መንገድ' },
      { en: 'A waterfall beside the forest', am: 'ከደኑ አጠገብ ያለ ፏፏቴ' },
    ],
    activities: [{ en: 'Walk the forest path with a local guide.', am: 'ከአካባቢው አስጎብኚ ጋር በደኑ መንገድ ይጓዙ።' }],
    practicalTips: [
      {
        en: 'Ask the zone tourism office about access before you go.',
        am: 'ከመሄድዎ በፊት ስለ መዳረሻው የዞኑን ቱሪዝም መምሪያ ይጠይቁ።',
      },
    ],
    toConfirm: [
      { en: 'The road in from Sawla', am: 'ከሳውላ የሚያደርሰው መንገድ' },
      { en: 'Whether you need a guide or a permit', am: 'አስጎብኚ ወይም ፈቃድ ያስፈልግ እንደሆነ' },
      { en: 'The best months to visit', am: 'ለጉብኝት ተስማሚ ወራት' },
    ],
    addedFromZoneSources: true,
    videos: [
      {
        youtubeId: 'fE3uWOwON10',
        title: { en: 'Kawucha protected forest', am: 'የካውቻ ጥብቅ ደን' },
        channel: 'Gofa TV',
      },
    ],
    reviewedOn: '2026-12-22',
    sources: [
      { label: 'Gofa TV · Kawucha protected forest (YouTube)', url: 'https://www.youtube.com/watch?v=fE3uWOwON10' },
      { label: 'Gofa Zone Tourism Department (Facebook)', url: 'https://www.facebook.com/profile.php?id=61587528870161' },
      { label: 'Gofa Zone Tourism Department · Kawucha forest and waterfall, 7 Aug 2026', url: 'https://www.facebook.com/story.php?story_fbid=122125497717250962&id=61587528870161' },
    ],
    featured: false,
  },
  {
    slug: 'womba-waterfall',
    category: 'nature',
    woreda: { en: 'Gofa Zone', am: 'ጎፋ ዞን' },
    title: { en: 'Womba waterfall', am: 'የዎምባ ፏፏቴ' },
    tagline: { en: 'A waterfall listed by the zone’s Tourism Department', am: 'የዞኑ ቱሪዝም መምሪያ የመዘገበው ፏፏቴ' },
    summary: {
      en: 'The Gofa Zone Tourism Department lists Womba waterfall among the zone’s natural attractions.',
      am: 'የጎፋ ዞን ቱሪዝም መምሪያ የዎምባን ፏፏቴ ከዞኑ የተፈጥሮ መስህቦች አንዱ አድርጎ ይጠቅሳል።',
    },
    story: [
      {
        en: 'In November 2026 the department shared a short video of the falls from the South Ethiopia Region Tourism Bureau.',
        am: 'መምሪያው በኅዳር 2019 ዓ.ም. ከደቡብ ኢትዮጵያ ክልል ቱሪዝም ቢሮ የተገኘ የፏፏቴውን አጭር ቪዲዮ አጋርቷል።',
      },
    ],
    highlights: [{ en: 'A natural waterfall', am: 'የተፈጥሮ ፏፏቴ' }],
    activities: [{ en: 'Ask a local guide about walking to the falls.', am: 'ወደ ፏፏቴው በእግር ስለመሄድ የአካባቢውን አስጎብኚ ይጠይቁ።' }],
    practicalTips: [
      {
        en: 'Ask locally about the path and the safest months to visit.',
        am: 'ስለ መንገዱና ለጉብኝት አስተማማኝ ስለሆኑት ወራት በአካባቢው ይጠይቁ።',
      },
    ],
    toConfirm: [
      { en: 'Which woreda it is in', am: 'የሚገኝበት ወረዳ' },
      { en: 'How to get there', am: 'እንዴት እንደሚደርሱ' },
      { en: 'Whether there is a path or a guide', am: 'መንገድ ወይም አስጎብኚ መኖሩን' },
      { en: 'The best months to visit', am: 'ለጉብኝት ተስማሚ ወራት' },
    ],
    addedFromZoneSources: true,
    reviewedOn: '2026-12-19',
    sources: [
      { label: 'Gofa Zone Tourism Department (Facebook)', url: 'https://www.facebook.com/profile.php?id=61587528870161' },
    ],
    featured: false,
  },
  {
    slug: 'sirso-protected-forest',
    category: 'nature',
    woreda: { en: 'Gofa Zone', am: 'ጎፋ ዞን' },
    title: { en: 'Sirso protected forest', am: 'የሲርሶ ጥብቅ ደን' },
    tagline: { en: 'Forest and mountain views', am: 'ደንና የተራራ ዕይታዎች' },
    summary: {
      en: 'Sirso is a protected forest with mountain views, featured by the Gofa Zone Tourism Department in December 2026.',
      am: 'ሲርሶ የተራራ ዕይታዎች ያሉት ጥብቅ ደን ሲሆን የጎፋ ዞን ቱሪዝም መምሪያ በታኅሣሥ 2019 ዓ.ም. አስተዋውቆታል።',
    },
    story: [
      {
        en: 'The department’s post shows dense forest and wide views over the mountains around it.',
        am: 'የመምሪያው ልጥፍ ጥቅጥቅ ያለ ደንና በዙሪያው ያሉትን ተራሮች የሚያሳዩ ሰፊ ዕይታዎችን ያሳያል።',
      },
      {
        en: 'In an August 2026 post, the department quotes the Koza woreda forest protection team leader: Melo Sirso natural forest covers 3,322.44 hectares, borders eight kebeles, and holds more than 135 native plant species and more than 23 bird species, as well as wild animals.',
        am: 'መምሪያው በነሐሴ 2018 ዓ.ም. ልጥፉ የኮዛ ወረዳ የደን ጥበቃ ቡድን መሪን ጠቅሶ የመሎ ሲርሶ የተፈጥሮ ደን 3,322.44 ሄክታር እንደሚሸፍን፣ ስምንት ቀበሌያትን እንደሚያዋስን፣ ከ135 በላይ አገር በቀል የዕፅዋት ዝርያዎችና ከ23 በላይ የአእዋፍ ዝርያዎች እንዲሁም የዱር እንስሳት እንደሚገኙበት ገልጿል።',
      },
      {
        en: 'The department’s December 2026 post describes Sirso as one of the protected forests of the South Ethiopia region and a water source for the people who live around it.',
        am: 'የመምሪያው የታኅሣሥ 2019 ዓ.ም. ልጥፍ ሲርሶን በደቡብ ኢትዮጵያ ክልል ከሚገኙ ጥብቅ ደኖች አንዱና ለአካባቢው ማኅበረሰብ የውሃ ምንጭ እንደሆነ ይገልጻል።',
      },
    ],
    highlights: [
      { en: 'Dense protected forest', am: 'ጥቅጥቅ ያለ ጥብቅ ደን' },
      { en: 'Mountain views', am: 'የተራራ ዕይታዎች' },
      { en: 'More than 135 native plant species and 23 bird species', am: 'ከ135 በላይ አገር በቀል ዕፅዋትና ከ23 በላይ የአእዋፍ ዝርያዎች' },
    ],
    activities: [{ en: 'Ask the tourism office about walks in the forest.', am: 'በደኑ ውስጥ ስለሚደረጉ የእግር ጉዞዎች የቱሪዝም መምሪያውን ይጠይቁ።' }],
    practicalTips: [
      {
        en: 'Protected forests can have entry rules. Check before you go.',
        am: 'ጥብቅ ደኖች የመግቢያ ደንቦች ሊኖራቸው ይችላል። ከመሄድዎ በፊት ያረጋግጡ።',
      },
    ],
    toConfirm: [
      { en: 'Where the forest is', am: 'ደኑ የሚገኝበት ቦታ' },
      { en: 'How to get there', am: 'እንዴት እንደሚደርሱ' },
      { en: 'Entry rules', am: 'የመግቢያ ደንቦች' },
      { en: 'Which woreda to name for the forest', am: 'ለደኑ የሚጠቀሰው ወረዳ' },
    ],
    addedFromZoneSources: true,
    reviewedOn: '2026-12-22',
    sources: [
      { label: 'Gofa Zone Tourism Department (Facebook)', url: 'https://www.facebook.com/profile.php?id=61587528870161' },
      { label: 'Gofa Zone Tourism Department · Sirso forest, 9 Aug 2026', url: 'https://www.facebook.com/story.php?story_fbid=122125743777250962&id=61587528870161' },
      { label: 'Gofa Zone Tourism Department · Sirso protected forest, 1 Dec 2026', url: 'https://www.facebook.com/story.php?story_fbid=122137480293250962&id=61587528870161' },
    ],
    featured: false,
  },
]

// The trip builder plans day by day from each place's base town and tips.
// Places added from the zone's own posts don't have those details yet, so the
// builder leaves them out until they do.
export const PLANNER_DESTINATIONS: GofaDestination[] = GOFA_DESTINATIONS.filter(
  (d) => !d.addedFromZoneSources,
)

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

// Places added from the Tourism Department's own posts live in their own file.
// They join the list here, after the planner and map lists above are built,
// because they have no base town for the planner and no checked map point yet.
import { ZONE_PLACES } from './gofa-zone-places'
GOFA_DESTINATIONS.push(...ZONE_PLACES)
