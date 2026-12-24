import type { GofaDestination } from './gofa-destinations'

// Places added from the Gofa Zone Tourism Department's own Facebook posts.
// Each one names the place and its woreda in a post, linked in its sources.
// Anything a post doesn't say is left out and listed under toConfirm.
// The Amharic still needs a fluent review.

const TOURISM_DEPARTMENT_POST = (postId: string) =>
  `https://www.facebook.com/story.php?story_fbid=${postId}&id=61587528870161`

type ZonePlace = Omit<GofaDestination, 'heroGradient'>

const PLACES: ZonePlace[] = [
  {
    slug: 'silo-protected-forest',
    category: 'nature',
    woreda: { en: 'Melo Gada', am: 'መሎ ጋዳ' },
    title: { en: 'Silo protected forest', am: 'የሲሎ ጥብቅ ደን' },
    tagline: { en: 'A protected forest in Melo Gada', am: 'በመሎ ጋዳ የሚገኝ ጥብቅ ደን' },
    summary: {
      en: 'Silo is a protected forest in Feleha Koysha kebele, Melo Gada woreda. The Gofa Zone Tourism Department describes it as a water source for the people who live around it and a home for wild animals and many kinds of birds.',
      am: 'ሲሎ በመሎ ጋዳ ወረዳ ፍሌሃ ኮይሻ ቀበሌ የሚገኝ ጥብቅ ደን ነው። የጎፋ ዞን ቱሪዝም መምሪያ ደኑ ለአካባቢው ነዋሪዎች የውሃ ምንጭ እንደሆነና የተለያዩ የዱር እንስሳትና የአእዋፍ ዝርያዎች እንደሚገኙበት ገልጿል።',
    },
    story: [
      {
        en: 'The department says the forest covers 1,200 hectares, 2,300 to 3,000 metres above sea level, and lies 16 km from Womba, the Melo Gada woreda town, and 102 km from Sawla.',
        am: 'መምሪያው እንደገለጸው ደኑ 1,200 ሄክታር ይሸፍናል፤ ከባሕር ጠለል በላይ ከ2,300 እስከ 3,000 ሜትር ከፍታ ላይ ይገኛል። ከመሎ ጋዳ ወረዳ ዋና ከተማ ዎምባ 16 ኪሎ ሜትር፣ ከሳውላ ደግሞ 102 ኪሎ ሜትር ርቆ ይገኛል።',
      },
    ],
    highlights: [
      { en: 'Forest on steep hills', am: 'በገደላማ ኮረብታዎች ላይ ያለ ደን' },
      { en: 'Wild animals and birds', am: 'የዱር እንስሳትና አእዋፍ' },
    ],
    activities: [
      {
        en: 'Ask the zone Tourism Department about visiting the forest.',
        am: 'ደኑን ስለመጎብኘት የዞኑን ቱሪዝም መምሪያ ይጠይቁ።',
      },
    ],
    practicalTips: [
      {
        en: 'Protected forests can have entry rules. Check before you go.',
        am: 'ጥብቅ ደኖች የመግቢያ ደንቦች ሊኖራቸው ይችላል። ከመሄድዎ በፊት ያረጋግጡ።',
      },
    ],
    toConfirm: [
      { en: 'Where the forest is on the map', am: 'ደኑ በካርታ ላይ የሚገኝበት ቦታ' },
      { en: 'How to get there', am: 'እንዴት እንደሚደርሱ' },
      { en: 'Entry rules', am: 'የመግቢያ ደንቦች' },
    ],
    addedFromZoneSources: true,
    reviewedOn: '2026-12-21',
    sources: [
      {
        label: 'Gofa Zone Tourism Department · Silo protected forest (Facebook, 28 Nov 2026)',
        url: TOURISM_DEPARTMENT_POST('122137152699250962'),
      },
    ],
    featured: false,
  },
  {
    slug: 'omo-river-demba-gofa',
    category: 'nature',
    woreda: { en: 'Demba Gofa', am: 'ደምባ ጎፋ' },
    title: { en: 'Omo River in Demba Gofa', am: 'የኦሞ ወንዝ በደምባ ጎፋ' },
    tagline: { en: 'The Omo River valley', am: 'የኦሞ ወንዝ ሸለቆ' },
    summary: {
      en: 'The Gofa Zone Tourism Department features the Omo River where it runs through Demba Gofa woreda.',
      am: 'የጎፋ ዞን ቱሪዝም መምሪያ የኦሞ ወንዝን በደምባ ጎፋ ወረዳ በሚያልፍበት ቦታ አስተዋውቋል።',
    },
    story: [
      {
        en: 'The department’s photos show the river in a valley between forested mountains. One of its posts also shows an orange-coloured spring among rocks.',
        am: 'የመምሪያው ፎቶዎች ወንዙን በደን በተሸፈኑ ተራሮች መካከል ባለ ሸለቆ ውስጥ ያሳያሉ። ከልጥፎቹ አንዱ በድንጋዮች መካከል ያለ ብርቱካናማ ቀለም ያለው ምንጭም ያሳያል።',
      },
    ],
    highlights: [
      { en: 'River valley between forested mountains', am: 'በደን በተሸፈኑ ተራሮች መካከል ያለ የወንዝ ሸለቆ' },
    ],
    activities: [
      {
        en: 'Ask the zone Tourism Department where you can see the river safely.',
        am: 'ወንዙን በደህንነት የት ማየት እንደሚችሉ የዞኑን ቱሪዝም መምሪያ ይጠይቁ።',
      },
    ],
    practicalTips: [
      {
        en: 'Rivers can rise fast in the rainy season. Stay back from the banks.',
        am: 'በዝናብ ወቅት ወንዞች በፍጥነት ሊሞሉ ይችላሉ። ከወንዙ ዳርቻ ይራቁ።',
      },
    ],
    toConfirm: [
      { en: 'Where to see the river', am: 'ወንዙን የት ማየት እንደሚቻል' },
      { en: 'How to get there', am: 'እንዴት እንደሚደርሱ' },
    ],
    addedFromZoneSources: true,
    reviewedOn: '2026-12-21',
    sources: [
      {
        label: 'Gofa Zone Tourism Department · Omo River in Demba Gofa (Facebook, 6 Mar 2026)',
        url: TOURISM_DEPARTMENT_POST('122107600653250962'),
      },
      {
        label: 'Gofa Zone Tourism Department · Omo River in Demba Gofa (Facebook, 25 Sep 2026)',
        url: TOURISM_DEPARTMENT_POST('122130428193250962'),
      },
    ],
    featured: false,
  },
  {
    slug: 'gelta-st-michael-church',
    category: 'culture',
    woreda: { en: 'Zala', am: 'ዛላ' },
    title: { en: 'Gelta St Michael church', am: 'የገልታ ቅዱስ ሚካኤል ቤተ ክርስቲያን' },
    tagline: { en: 'A round church among trees in Zala', am: 'በዛላ በዛፎች መካከል ያለ ክብ ቤተ ክርስቲያን' },
    summary: {
      en: 'The Gofa Zone Tourism Department featured Gelta St Michael church, in Zala woreda, in March 2026.',
      am: 'የጎፋ ዞን ቱሪዝም መምሪያ በዛላ ወረዳ የሚገኘውን የገልታ ቅዱስ ሚካኤል ቤተ ክርስቲያን በመጋቢት 2018 ዓ.ም. አስተዋውቋል።',
    },
    story: [
      {
        en: 'The department’s photos show a round church with a conical roof, set among tall trees.',
        am: 'የመምሪያው ፎቶዎች በረጃጅም ዛፎች መካከል ያለ ሾጣጣ ጣሪያ ያለው ክብ ቤተ ክርስቲያን ያሳያሉ።',
      },
    ],
    highlights: [{ en: 'Round church with a conical roof', am: 'ሾጣጣ ጣሪያ ያለው ክብ ቤተ ክርስቲያን' }],
    activities: [
      {
        en: 'Ask at the church before you visit, and dress modestly.',
        am: 'ከመጎብኘትዎ በፊት በቤተ ክርስቲያኑ ይጠይቁ፤ ጨዋ አለባበስ ይልበሱ።',
      },
    ],
    practicalTips: [
      {
        en: 'Ask before taking photos inside.',
        am: 'በውስጥ ፎቶ ከማንሳትዎ በፊት ፈቃድ ይጠይቁ።',
      },
    ],
    toConfirm: [
      { en: 'Where the church is on the map', am: 'ቤተ ክርስቲያኑ በካርታ ላይ የሚገኝበት ቦታ' },
      { en: 'How to get there', am: 'እንዴት እንደሚደርሱ' },
      { en: 'Visiting times', am: 'የጉብኝት ሰዓቶች' },
    ],
    addedFromZoneSources: true,
    reviewedOn: '2026-12-21',
    sources: [
      {
        label: 'Gofa Zone Tourism Department · Gelta St Michael church (Facebook, 22 Mar 2026)',
        url: TOURISM_DEPARTMENT_POST('122110187595250962'),
      },
    ],
    featured: false,
  },
  {
    slug: 'uba-debre-tsehay-museum',
    category: 'history',
    woreda: { en: 'Uba Debre Tsehay', am: 'ኡባ ደብረ ፀሐይ' },
    title: { en: 'Uba Debre Tsehay museum', am: 'የኡባ ደብረ ፀሐይ ሙዝየም' },
    tagline: { en: 'Objects from Gofa’s daily life and history', am: 'የጎፋ የዕለት ተዕለት ሕይወትና የታሪክ ቅርሶች' },
    summary: {
      en: 'The Gofa Zone Tourism Department describes the Uba Debre Tsehay museum as part of Gofa Zone’s cultural heritage.',
      am: 'የጎፋ ዞን ቱሪዝም መምሪያ የኡባ ደብረ ፀሐይ ሙዝየምን የጎፋ ዞን የባህል ሀብት እንደሆነ ገልጿል።',
    },
    story: [
      {
        en: 'The department’s photos show clay pots, decorated gourds, spears and an animal skin on display.',
        am: 'የመምሪያው ፎቶዎች ለዕይታ የቀረቡ የሸክላ ዕቃዎችን፣ ያጌጡ ቅሎችን፣ ጦሮችንና የእንስሳ ቆዳን ያሳያሉ።',
      },
    ],
    highlights: [{ en: 'Clay pots and decorated gourds', am: 'የሸክላ ዕቃዎችና ያጌጡ ቅሎች' }],
    activities: [
      {
        en: 'Ask the zone Tourism Department about opening times before you go.',
        am: 'ከመሄድዎ በፊት ስለ መክፈቻ ሰዓቱ የዞኑን ቱሪዝም መምሪያ ይጠይቁ።',
      },
    ],
    practicalTips: [
      {
        en: 'Ask before taking photos of the objects.',
        am: 'ቅርሶቹን ፎቶ ከማንሳትዎ በፊት ፈቃድ ይጠይቁ።',
      },
    ],
    toConfirm: [
      { en: 'Where the museum is', am: 'ሙዝየሙ የሚገኝበት ቦታ' },
      { en: 'Opening times', am: 'የመክፈቻ ሰዓቶች' },
      { en: 'Entry fee', am: 'የመግቢያ ክፍያ' },
    ],
    addedFromZoneSources: true,
    reviewedOn: '2026-12-21',
    sources: [
      {
        label: 'Gofa Zone Tourism Department · Uba Debre Tsehay museum (Facebook, 21 Mar 2026)',
        url: TOURISM_DEPARTMENT_POST('122110079793250962'),
      },
    ],
    featured: false,
  },
  {
    slug: 'kintti-shallo-rock',
    category: 'nature',
    woreda: { en: 'Oyda', am: 'ኦይዳ' },
    title: { en: 'Kintti Shallo rock', am: 'የቅንጢ ሻሎ ድንጋይ' },
    tagline: { en: 'A great rock in Oyda woreda', am: 'በኦይዳ ወረዳ የሚገኝ ትልቅ ድንጋይ' },
    summary: {
      en: 'The Gofa Zone Tourism Department features Kintti Shallo, a large rock in Oyda woreda.',
      am: 'የጎፋ ዞን ቱሪዝም መምሪያ በኦይዳ ወረዳ የሚገኘውን ትልቁን የቅንጢ ሻሎ ድንጋይ አስተዋውቋል።',
    },
    story: [
      {
        en: 'The department’s photos show a wide dome of grey rock with a face streaked orange and red, a pool of green water in a hollow of the rock, and visitors standing on the top. A path between piles of stones and trees leads towards it.',
        am: 'የመምሪያው ፎቶዎች ብርቱካናማና ቀይ ጅራቶች ያሉበት ሰፊ ግራጫ ድንጋይ፣ በድንጋዩ ጎድጓዳ ውስጥ ያለ አረንጓዴ ውሃ ያለበት ኩሬ፣ እንዲሁም በአናቱ ላይ የቆሙ ጎብኚዎችን ያሳያሉ። በድንጋይ ክምሮችና በዛፎች መካከል ያለ መንገድ ወደዚያው ይወስዳል።',
      },
    ],
    highlights: [
      { en: 'Orange and red streaks on the rock face', am: 'በድንጋዩ ገጽታ ላይ ያሉ ብርቱካናማና ቀይ ጅራቶች' },
      { en: 'A rock pool near the top', am: 'ከአናቱ አቅራቢያ ያለ የድንጋይ ኩሬ' },
    ],
    activities: [
      {
        en: 'Ask the zone Tourism Department or the Oyda woreda office about visiting the rock.',
        am: 'ድንጋዩን ስለመጎብኘት የዞኑን ቱሪዝም መምሪያ ወይም የኦይዳ ወረዳ ጽሕፈት ቤትን ይጠይቁ።',
      },
    ],
    practicalTips: [
      {
        en: 'Bare rock gets hot and slippery. Wear shoes with grip and keep back from the edges.',
        am: 'ባዶ ድንጋይ ይግላል፤ ያንሸራትታልም። የማያንሸራትቱ ጫማዎችን ያድርጉ፤ ከጠርዞቹም ይራቁ።',
      },
    ],
    toConfirm: [
      { en: 'How far it is from Oyda town and from Sawla', am: 'ከኦይዳ ከተማና ከሳውላ ያለው ርቀት' },
      { en: 'How to get there', am: 'እንዴት እንደሚደርሱ' },
      { en: 'Whether climbing the rock is allowed', am: 'ድንጋዩ ላይ መውጣት ይፈቀድ እንደሆነ' },
    ],
    addedFromZoneSources: true,
    reviewedOn: '2026-12-23',
    sources: [
      {
        label: 'Gofa Zone Tourism Department · Kintti Shallo rock, Oyda (Facebook, 27 Apr 2026)',
        url: TOURISM_DEPARTMENT_POST('122115236613250962'),
      },
      {
        label: 'Gofa Zone Tourism Department · Kintti Shallo rock (Facebook, 16 Sep 2026)',
        url: TOURISM_DEPARTMENT_POST('122129335593250962'),
      },
    ],
    featured: false,
  },
  {
    slug: 'dubdube-waterfall',
    category: 'nature',
    woreda: { en: 'Melo Gada', am: 'መሎ ጋዳ' },
    title: { en: 'Dubdube waterfall', am: 'የዱብዱቤ ፏፏቴ' },
    tagline: { en: 'A tall waterfall in Melo Gada', am: 'በመሎ ጋዳ የሚገኝ ረጅም ፏፏቴ' },
    summary: {
      en: 'The Gofa Zone Tourism Department features Dubdube waterfall in Melo Gada woreda.',
      am: 'የጎፋ ዞን ቱሪዝም መምሪያ በመሎ ጋዳ ወረዳ የሚገኘውን የዱብዱቤ ፏፏቴ አስተዋውቋል።',
    },
    story: [
      {
        en: 'The department’s photo shows a tall, narrow waterfall dropping down a cliff covered in green plants into a pool among dark rocks.',
        am: 'የመምሪያው ፎቶ በአረንጓዴ ተክሎች በተሸፈነ ገደል ላይ ወርዶ በጥቁር ድንጋዮች መካከል ወዳለ ኩሬ የሚወድቅ ረጅምና ጠባብ ፏፏቴ ያሳያል።',
      },
    ],
    highlights: [
      { en: 'A long single drop down a green cliff', am: 'በአረንጓዴ ገደል ላይ የሚወርድ ረጅም ፏፏቴ' },
    ],
    activities: [
      {
        en: 'Ask the zone Tourism Department or the Melo Gada woreda office about visiting the waterfall.',
        am: 'ፏፏቴውን ስለመጎብኘት የዞኑን ቱሪዝም መምሪያ ወይም የመሎ ጋዳ ወረዳ ጽሕፈት ቤትን ይጠይቁ።',
      },
    ],
    practicalTips: [
      {
        en: 'Rocks near waterfalls are slippery. Stay back from the pool’s edge.',
        am: 'በፏፏቴዎች አቅራቢያ ያሉ ድንጋዮች ያንሸራትታሉ። ከኩሬው ዳርቻ ይራቁ።',
      },
    ],
    toConfirm: [
      { en: 'How far it is from Womba and from Sawla', am: 'ከዎምባና ከሳውላ ያለው ርቀት' },
      { en: 'How to get there', am: 'እንዴት እንደሚደርሱ' },
      { en: 'The department’s Amharic spelling of Dubdube', am: 'መምሪያው ዱብዱቤን በአማርኛ የሚጽፍበት መንገድ' },
    ],
    addedFromZoneSources: true,
    reviewedOn: '2026-12-23',
    sources: [
      {
        label: 'Gofa Zone Tourism Department · Dubdube waterfall, Melo Gada (Facebook, 7 Feb 2026)',
        url: TOURISM_DEPARTMENT_POST('122098416369250962'),
      },
    ],
    featured: false,
  },
]

// The cast keeps these entries valid whether or not GofaDestination still has
// a heroGradient field (an open PR removes it).
export const ZONE_PLACES: GofaDestination[] = PLACES.map(
  (place) => ({ ...place, heroGradient: '' }) as GofaDestination,
)
