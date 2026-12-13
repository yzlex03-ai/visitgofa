import type { BilingualText } from './gofa-destinations'

export interface GofaEditorialStory {
  slug: string
  theme: 'cultural_heritage' | 'ecology' | 'gastronomy' | 'history'
  readingTimeMinutes: number
  publishedAt: string
  title: BilingualText
  authorName: BilingualText
  authorRole: BilingualText
  excerpt: BilingualText
  pullQuote: BilingualText
  bodyParagraphs: BilingualText[]
  relatedDestinationSlugs: string[]
  heroGradient: string
}

export interface GofaCulturalEvent {
  slug: string
  eventType: 'cultural_festival' | 'weekly_market' | 'harvest_event' | 'tourism_expo'
  woreda: BilingualText
  scheduleVerified?: boolean
  startDate: string
  endDate: string
  seasonWindow: BilingualText
  venueName: BilingualText
  coordinates: { lat: number; lng: number }
  title: BilingualText
  summary: BilingualText
  visitorGuidance: BilingualText
}

function validDate(value: string) {
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function isScheduledEvent(event: GofaCulturalEvent, now = new Date()) {
  if (event.scheduleVerified !== true || !validDate(event.startDate) || !validDate(event.endDate)) return false
  // Inclusive local end date in Ethiopia (UTC+03).
  const today = new Date(now.getTime() + 3 * 3600_000).toISOString().slice(0, 10)
  return event.startDate <= event.endDate && event.endDate >= today
}

export const GOFA_STORIES: GofaEditorialStory[] = [
  {
    slug: 'dunguze-threads-of-identity-in-gofa',
    theme: 'cultural_heritage',
    readingTimeMinutes: 6,
    publishedAt: '2026-10-14',
    title: {
      en: 'Threads of Gold, Crimson & Ebony: Inside Gofa’s Dunguze Weaving Heritage',
      am: 'የወርቅ፣ የቀይ እና የጥቁር ክሮች ጥምረት፡ የጎፋ የዱንጉዜ አልባሳት ታሪክ እና ጥበብ',
    },
    authorName: {
      en: 'Sawla Heritage Editorial Desk',
      am: 'የሳውላ ባህል እና ቅርስ ዝግጅት ክፍል',
    },
    authorRole: {
      en: 'Gofa Zone Cultural Documentation Initiative',
      am: 'የጎፋ ዞን የባህል ጥናት እና ዶክመንቴሽን',
    },
    excerpt: {
      en: 'Across workshops in Sawla, Bulki, and Oyda, master weavers transform hand-spun highland cotton into the iconic geometric stripes of Dunguze—a living emblem of Southern Ethiopian pride.',
      am: 'በሳውላ፣ ቡልቂ እና ኦይዳ የሚገኙ የሸማ ጥበበኞች በእጅ የተፈተለውን የደጋ ጥጥ ወደ ደማቁ የዱንጉዜ ባህላዊ ልብስ እንዴት እንደሚቀይሩት ይመልከቱ።',
    },
    pullQuote: {
      en: 'Every stripe in a handwoven Gofa Dunguze carries meaning: black for fertile highland earth, red for ancestral courage, and gold for harvest abundance.',
      am: 'በእያንዳንዱ የዱንጉዜ ጥበብ ውስጥ ያለው ጥቁር ለም መሬታችንን፣ ቀይ ጀግንነትን፣ ቢጫው ደግሞ የምርትና የብልጽግና ተስፋን ይወክላል።',
    },
    bodyParagraphs: [
      {
        en: 'Walk through the artisan quarters of Sawla on a crisp morning and you will hear the rhythmic clatter of wooden pit-looms before you see the cloth. Here, multi-generational weaving families interlace bold bands of black, crimson, and golden-yellow cotton into garments worn at weddings, Gazze celebrations, and regional assemblies.',
        am: 'በማለዳ በሳውላ የዕደ-ጥበብ መንደሮች ሲዘዋወሩ የሸማኔዎችን የመወርወሪያ ድምፅ ይሰማሉ። ለትውልዶች የቆየው ይህ ጥበብ በሠርግ፣ በጋዜ በዓላት እና በታላላቅ ባህላዊ ስብሰባዎች የሚለበሱትን ውብ የዱንጉዜ አልባሳት ያመርታል።',
      },
      {
        en: 'Visitors can visit cooperative workshops in Sawla and Bulki to watch cotton spinning, natural and colorfast dyeing, and warp alignment firsthand—purchasing authentic stoles, tunics, and home textiles directly from the makers.',
        am: 'ጎብኚዎች በሳውላ እና በቡልቂ የሚገኙ የሸማ ኅብረት ሥራ ማኅበራትን በመጎብኘት የጥጥ ፈትል እና የሽመና ሂደቱን በአካል መመልከትና ትክክለኛ የዱንጉዜ ውጤቶችን ከአምራቾቹ መግዛት ይችላሉ።',
      },
    ],
    relatedDestinationSlugs: [
      'sawla-highland-skyline-and-market',
      'oyda-cultural-villages-and-terraces',
    ],
    heroGradient: 'linear-gradient(135deg, #7C2D12 0%, #B45309 50%, #0F172A 100%)',
  },
  {
    slug: 'forest-coffee-korarima-and-white-honey-of-melo-koza',
    theme: 'gastronomy',
    readingTimeMinutes: 5,
    publishedAt: '2026-10-28',
    title: {
      en: 'Highland Honey, Korarima & Shade Coffee: A Culinary Journey Through Gofa',
      am: 'የደጋ ነጭ ማር፣ ኮረሪማ እና የደን ቡና፡ የጎፋ ባህላዊ የጣዕም ጉዞ',
    },
    authorName: {
      en: 'Gofa Agro-Tourism Collective',
      am: 'የጎፋ አግሮ-ቱሪዝም ማኅበር',
    },
    authorRole: {
      en: 'Sawla & Melo Koza Field Notes',
      am: 'የሳውላ እና መሎ ኮዛ የመስክ ዘገባ',
    },
    excerpt: {
      en: 'From wild korarima pods harvested beneath Melo Koza’s cloud canopy to floral highland honey in Gezei Gofa, Gofa Zone’s mountain agroforestry produces some of Ethiopia’s most aromatic flavors.',
      am: 'በመሎ ኮዛ ጥቅጥቅ ያሉ ደኖች ውስጥ ከሚመረተው ኮረሪማ እና የደን ቡና እስከ ገዜ ጎፋ ነጭ የደጋ ማር ድረስ የጎፋን ልዩ የተፈጥሮ ምርቶች ይተዋወቁ።',
    },
    pullQuote: {
      en: 'In Gofa, a coffee ceremony is never rushed—it is paired with aromatic korarima, fresh highland honey, and warm barley or enset bread shared beside the hearth.',
      am: 'በጎፋ የቡና ሥነ-ሥርዓት ከኮረሪማ መዓዛ፣ ከተፈጥሮ የደጋ ማር እና ከባህላዊ የእንሰትና የገብስ ምግቦች ጋር በፍቅር የሚቀርብ የእንግዳ መቀበያ ወግ ነው።',
    },
    bodyParagraphs: [
      {
        en: 'At elevations between 1,700 and 2,400 meters, smallholder families in Melo Koza and Gezei Gofa practice multi-layered agroforestry—growing heirloom Arabica coffee beneath native shade trees while cultivating korarima (Aframomum corrorima) on the moist forest floor.',
        am: 'ከ1,700 እስከ 2,400 ሜትር ከፍታ ላይ የሚገኙ የመሎ ኮዛ እና የገዜ ጎፋ አርሶ አደሮች በጥንታዊ ዛፎች ጥላ ስር የተፈጥሮ ቡናን እና ኮረሪማን በጥምር ግብርና ያለማሉ።',
      },
      {
        en: 'High on the flowering ridges above Bulki, traditional cylindrical beehives hung in indigenous trees yield fragrant mountain honey prized across Ethiopia.',
        am: 'በቡልቂ ደጋማ ተራሮች ላይ በሚገኙ ዛፎች ላይ የሚሰቀሉ ባህላዊ ቀፎዎች በመላው ኢትዮጵያ ተፈላጊ የሆነውን ጥሩ መዓዛ ያለው የደጋ ማር ያስገኛሉ።',
      },
    ],
    relatedDestinationSlugs: [
      'melo-koza-omo-gorge-escarpment',
      'bulki-and-gezei-gofa-cloud-ridges',
    ],
    heroGradient: 'linear-gradient(135deg, #11422B 0%, #1B5E3F 55%, #7C2D12 100%)',
  },
  {
    slug: 'bamboo-homesteads-and-enset-gardens-of-bulki',
    theme: 'ecology',
    readingTimeMinutes: 7,
    publishedAt: '2026-11-08',
    title: {
      en: 'Living Architecture: How Highland Bamboo & Enset Sustain Gofa’s Cloud Ridges',
      am: 'ሕያው ስነ-ሕንፃ፡ የደጋ ቀርከሃ እና እንሰት የጎፋን ተራሮች እንዴት እንደሚያስውቡ',
    },
    authorName: {
      en: 'Dr. Tadesse & Gezei Gofa Field Team',
      am: 'የገዜ ጎፋ የተፈጥሮ እና ባህል ጥናት ቡድን',
    },
    authorRole: {
      en: 'Highland Architecture & Agro-Ecology Series',
      am: 'የደጋ ስነ-ሕንፃ እና ስነ-ምህዳር ጥናት',
    },
    excerpt: {
      en: 'High above 2,400 meters in Gezei Gofa and Oyda, communities weave split mountain bamboo into resilient vaulted homes surrounded by drought-proof enset groves.',
      am: 'ከ2,400 ሜትር በላይ ከፍታ ላይ በገዜ ጎፋ እና በኦይዳ ማኅበረሰቡ ከተራራ ቀርከሃ የሚገነባቸውን ውብ እና ዘላቂ ባህላዊ ቤቶች ይመልከቱ።',
    },
    pullQuote: {
      en: 'Built entirely without industrial steel or concrete, a woven Gofa highland bamboo house breathes with the mountain mist and lasts for decades.',
      am: 'ያለ ዘመናዊ ብረትና ሲሚንቶ በቀርከሃ ጥበብ ብቻ የሚገነቡት የጎፋ ደጋማ ቤቶች ለአሥርተ ዓመታት ጸንተው የሚቆዩ የአካባቢው የምህንድስና ውጤቶች ናቸው።',
    },
    bodyParagraphs: [
      {
        en: 'Surrounding every highland compound in Bulki and Oyda stands a lush ring of enset (Ensete ventricosum) and mountain bamboo (Oldeania alpina). Together they anchor steep topsoil against heavy rains, provide year-round food security, and supply renewable structural timber.',
        am: 'በቡልቂ እና በኦይዳ በእያንዳንዱ መኖሪያ ቤት ዙሪያ የሚገኘው የእንሰት እና የቀርከሃ ተክል አፈርን ከመሸርሸር ከመጠበቁም በላይ የምግብ ዋስትናን እና የቤት መሥሪያ ግብዓትን ያቀርባል።',
      },
    ],
    relatedDestinationSlugs: [
      'bulki-and-gezei-gofa-cloud-ridges',
      'ancient-gofa-royal-hilltop-heritage',
    ],
    heroGradient: 'linear-gradient(135deg, #0F172A 0%, #11422B 60%, #1B5E3F 100%)',
  },
]

export const GOFA_EVENTS: GofaCulturalEvent[] = [
  {
    slug: 'gazze-gofa-cultural-new-year-festival',
    eventType: 'cultural_festival',
    woreda: {
      en: 'Sawla, Bulki & Across Gofa Zone',
      am: 'በሳውላ፣ ቡልቂ እና በመላው ጎፋ ዞን',
    },
    startDate: '2026-09-26',
    endDate: '2026-09-30',
    seasonWindow: {
      en: 'Annual · Late September (Meskerem)',
      am: 'በየዓመቱ · መስከረም ወር',
    },
    venueName: {
      en: 'Sawla Central Stadium & Historic Highland Assembly Grounds',
      am: 'የሳውላ ማዕከላዊ ስታዲየም እና ታሪካዊ የሸንጎ አደባባዮች',
    },
    coordinates: { lat: 6.2994, lng: 36.8852 },
    title: {
      en: 'Gazze Maskala — Gofa Cultural New Year & Heritage Festival',
      am: 'የጋዜ መስቀል — የጎፋ ባህላዊ የዘመን መለወጫ እና የቅርስ በዓል',
    },
    summary: {
      en: 'A cultural celebration in Gofa Zone featuring handwoven Dunguze attire, traditional horsemanship, bamboo-flute ensembles, blessings by community elders, and communal feasts.',
      am: 'ተሳታፊዎች በዱንጉዜ ባህላዊ አልባሳት ደምቀው የሚገኙበት፣ ባህላዊ ጭፈራዎች፣ የፈረስ ግልቢያ፣ የአዛውንቶች ምርቃት እና ባህላዊ ምግቦች የሚቀርቡበት ባህላዊ በዓል።',
    },
    visitorGuidance: {
      en: 'Book Sawla guesthouses and hotels at least 3 weeks in advance for late-September festivities.',
      am: 'በመስከረም ወር ለሚከበረው በዓል ወደ ሳውላ ሲመጡ የሆቴል ማረፊያዎን ቢያንስ ከ3 ሳምንት በፊት ያሲዙ።',
    },
  },
  {
    slug: 'sawla-grand-weekly-artisan-and-spice-market',
    eventType: 'weekly_market',
    woreda: {
      en: 'Sawla City Administration',
      am: 'ሳውላ ከተማ አስተዳደር',
    },
    startDate: '2026-11-28',
    endDate: '2026-11-28',
    seasonWindow: {
      en: 'Every Week · Main Market Days (Year-Round)',
      am: 'በየሳምንቱ · ዓመቱን ሙሉ የሚካሄድ ታላቅ ገበያ',
    },
    venueName: {
      en: 'Sawla Central Open-Air Market Quarter',
      am: 'የሳውላ ማዕከላዊ የገበያ ስፍራ',
    },
    coordinates: { lat: 6.3012, lng: 36.8865 },
    title: {
      en: 'Sawla Highland Spice, Honey & Dunguze Craft Market',
      am: 'የሳውላ የቅመማ ቅመም፣ የማር እና የዱንጉዜ ዕደ-ጥበብ ገበያ',
    },
    summary: {
      en: 'Highland farmers and weavers from Demba Gofa, Gezei Gofa, and Oyda converge in Sawla to trade fresh korarima, white highland honey, coffee beans, pottery, and handwoven Dunguze textiles.',
      am: 'ከደምባ ጎፋ፣ ገዜ ጎፋ እና ኦይዳ የሚመጡ አርሶ አደሮች እና የዕደ-ጥበብ ባለሙያዎች ኮረሪማ፣ ነጭ የደጋ ማር፣ ቡና እና የዱንጉዜ ልብሶችን የሚያቀርቡበት ደማቅ ገበያ።',
    },
    visitorGuidance: {
      en: 'Arrive between 8:30 AM and 11:30 AM for photography and direct craft purchases.',
      am: 'ከጠዋቱ 2፡30 እስከ 5፡30 ባለው ጊዜ ውስጥ መጎብኘት ይመከራል።',
    },
  },
  {
    slug: 'melo-koza-forest-coffee-and-honey-harvest-week',
    eventType: 'harvest_event',
    woreda: {
      en: 'Melo Koza & Gezei Gofa Highlands',
      am: 'መሎ ኮዛ እና ገዜ ጎፋ ደጋማ አካባቢዎች',
    },
    startDate: '2026-12-05',
    endDate: '2026-12-12',
    seasonWindow: {
      en: 'Annual Harvest · November – January',
      am: 'ዓመታዊ የምርት ወቅት · ከኅዳር – ጥር',
    },
    venueName: {
      en: 'Laha & Bulki Cooperative Roasting & Honey Centers',
      am: 'የላሃ እና የቡልቂ የቡና እና የማር ኅብረት ሥራ ማዕከላት',
    },
    coordinates: { lat: 6.465, lng: 36.612 },
    title: {
      en: 'Gofa Forest Coffee & Highland White Honey Harvest Tasting',
      am: 'የጎፋ የደን ቡና እና የደጋ ነጭ ማር የምርት ወቅት ቅምሻ',
    },
    summary: {
      en: 'Explore the connection between shade-grown coffee, beekeeping and the work of local cooperatives.',
      am: 'የደን ቡና ምርትና ንብ ማነብ ከአካባቢው ኅብረት ሥራ ማኅበራት ሥራ ጋር እንዴት እንደሚያያዙ ይወቁ።',
    },
    visitorGuidance: {
      en: 'Arrange 4x4 transport and cooperative visits through Sawla tour operators.',
      am: 'በሳውላ አስጎብኚዎች በኩል የ4x4 ትራንስፖርት እና የጉብኝት ፕሮግራም ያስተካክሉ።',
    },
  },
]

export function getStoryBySlug(slug: string): GofaEditorialStory | undefined {
  return GOFA_STORIES.find((s) => s.slug === slug)
}
