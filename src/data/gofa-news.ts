import type { BilingualText, GofaVideo } from './gofa-destinations'
import type { DatePrecision } from '@/lib/dates'

// News written in VisitGofa's own words from the zone's official pages and
// channels, with a link back to each source. The Gofa Zone Communication
// Office has allowed VisitGofa to use its pages' posts for this site.
// Add an item only when it names the office or page that issued it.

export type NewsCategory = 'tourism' | 'culture' | 'announcements'

export interface GofaNewsItem {
  slug: string
  date: string
  datePrecision: DatePrecision
  category: NewsCategory
  title: BilingualText
  summary: BilingualText
  source: { name: BilingualText; url: string }
  video?: GofaVideo
  // Shown under the summary when part of the item is not yet confirmed.
  note?: BilingualText
}

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, BilingualText> = {
  tourism: { en: 'Tourism', am: 'ቱሪዝም' },
  culture: { en: 'Culture and events', am: 'ባህልና ዝግጅቶች' },
  announcements: { en: 'Announcements', am: 'ማስታወቂያዎች' },
}

const TOURISM_DEPARTMENT: BilingualText = {
  en: 'Gofa Zone Tourism Department',
  am: 'የጎፋ ዞን ቱሪዝም መምሪያ',
}
const TOURISM_DEPARTMENT_PAGE = 'https://www.facebook.com/profile.php?id=61587528870161'

export const GOFA_NEWS: GofaNewsItem[] = [
  {
    slug: 'region-nature-photos-dec-2026',
    date: '2026-12-18',
    datePrecision: 'day',
    category: 'tourism',
    title: {
      en: 'Tourism Department shares photos of Gofa’s waterfalls and forests',
      am: 'የቱሪዝም መምሪያው የጎፋን ፏፏቴዎችና ደኖች ፎቶዎች አጋራ',
    },
    summary: {
      en: 'The department posted 15 photos of waterfalls and forest as part of a post on the South Ethiopia Region’s nature and the variety of its peoples.',
      am: 'መምሪያው ስለ ደቡብ ኢትዮጵያ ክልል ተፈጥሮና የሕዝቦቹ ብዝኃነት ባጋራው ልጥፍ 15 የፏፏቴና የደን ፎቶዎችን አካቷል።',
    },
    source: {
      name: TOURISM_DEPARTMENT,
      url: 'https://www.facebook.com/permalink.php?story_fbid=pfbid0zPXFpQMeYM8sqSyWDyE8xS4Ys95g8DBLkBz9jY2d24PDqXUmVTrzmnreVwdaZZkDl&id=61587528870161',
    },
  },
  {
    slug: 'sawla-corridor-works-dec-2026',
    date: '2026-12-01',
    datePrecision: 'month',
    category: 'announcements',
    title: {
      en: 'Corridor works under way in Sawla',
      am: 'በሳውላ የኮሪደር ልማት ሥራ እየተከናወነ ነው',
    },
    summary: {
      en: 'The Tourism Department reports that corridor works in Sawla aim to make the town better for leisure, tourism, trade and investment.',
      am: 'የቱሪዝም መምሪያው በሳውላ የሚካሄደው የኮሪደር ልማት ከተማዋን ለመዝናኛ፣ ለቱሪዝም፣ ለንግድና ለኢንቨስትመንት የተሻለ ለማድረግ ያለመ መሆኑን ገልጿል።',
    },
    source: { name: TOURISM_DEPARTMENT, url: 'https://www.facebook.com/reel/1892380671977966' },
  },
  {
    slug: 'regional-culture-sports-festival-dec-2026',
    date: '2026-12-01',
    datePrecision: 'month',
    category: 'culture',
    title: {
      en: '4th South Ethiopia Region culture and sports festival ends in Sawla',
      am: '4ኛው የደቡብ ኢትዮጵያ ክልል የባህልና ስፖርት ፌስቲቫል በሳውላ ተጠናቀቀ',
    },
    summary: {
      en: 'Gofa Zone and Sawla hosted the region’s fourth culture and sports competition festival, the Tourism Department reports.',
      am: 'ጎፋ ዞንና ሳውላ አራተኛውን የክልሉን የባህልና ስፖርት ውድድር ፌስቲቫል ማስተናገዳቸውን የቱሪዝም መምሪያው ዘግቧል።',
    },
    note: { en: 'Dates and results still to be confirmed.', am: 'ቀናቱና ውጤቶቹ ገና ይረጋገጣሉ።' },
    source: { name: TOURISM_DEPARTMENT, url: TOURISM_DEPARTMENT_PAGE },
  },
  {
    slug: 'visit-south-ethiopia-expo-arba-minch',
    date: '2026-12-05',
    datePrecision: 'day',
    category: 'tourism',
    title: {
      en: '“Visit South Ethiopia” tourism expo held in Arba Minch',
      am: '“ደቡብ ኢትዮጵያን ይጎብኙ” የቱሪዝም ኤክስፖ በአርባ ምንጭ ተካሄደ',
    },
    summary: {
      en: 'Gofa TV reports that the regional tourism expo took place in Arba Minch on 26 and 27 Hedar 2019 E.C.',
      am: 'የክልሉ የቱሪዝም ኤክስፖ ኅዳር 26 እና 27 ቀን 2019 ዓ.ም. በአርባ ምንጭ መካሄዱን ጎፋ ቴሌቪዥን ዘግቧል።',
    },
    source: { name: { en: 'Gofa TV', am: 'ጎፋ ቴሌቪዥን' }, url: 'https://www.facebook.com/gofatelevision' },
  },
  {
    slug: 'domestic-tourism-focus-nov-2026',
    date: '2026-11-01',
    datePrecision: 'month',
    category: 'tourism',
    title: {
      en: 'Tourism Department puts its focus on domestic tourism',
      am: 'የቱሪዝም መምሪያው በአገር ውስጥ ቱሪዝም ላይ ትኩረት አደረገ',
    },
    summary: {
      en: 'The department says it is concentrating on encouraging Ethiopians to visit the zone.',
      am: 'መምሪያው ኢትዮጵያውያን ዞኑን እንዲጎበኙ በማበረታታት ላይ እያተኮረ መሆኑን ገልጿል።',
    },
    source: { name: TOURISM_DEPARTMENT, url: TOURISM_DEPARTMENT_PAGE },
  },
  {
    slug: 'culture-tourism-promotion-2025',
    date: '2025-01-01',
    datePrecision: 'year',
    category: 'tourism',
    title: {
      en: 'Zone Culture and Tourism department works to promote Gofa’s destinations',
      am: 'የዞኑ ባህልና ቱሪዝም መምሪያ የጎፋን መዳረሻዎች ለማስተዋወቅ እየሠራ ነው',
    },
    summary: {
      en: 'In a video from the Gofa Zone Administration, the department describes its work to make the zone’s destinations better known.',
      am: 'የጎፋ ዞን አስተዳደር ባጋራው ቪዲዮ መምሪያው የዞኑን መዳረሻዎች ለማስተዋወቅ የሚሠራውን ሥራ ያብራራል።',
    },
    source: {
      name: { en: 'Gofa Zone Administration (YouTube)', am: 'የጎፋ ዞን አስተዳደር (ዩቲዩብ)' },
      url: 'https://www.youtube.com/watch?v=tR1dfZE3-qc',
    },
    video: {
      youtubeId: 'tR1dfZE3-qc',
      title: { en: 'Promoting Gofa’s destinations', am: 'የጎፋን መዳረሻዎች ማስተዋወቅ' },
      channel: 'Gofa Zone Administration',
    },
  },
]

export function getLatestNews(limit = GOFA_NEWS.length) {
  return [...GOFA_NEWS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit)
}
