import type { LocalizedText } from '@/data/gofa-destinations'

export type BusinessType =
  | 'hotel'
  | 'guesthouse'
  | 'restaurant'
  | 'coffee_house'
  | 'tour_operator'
  | 'local_guide'
  | 'transport_4x4'
  | 'dunguze_shop'

export type VerificationStatus =
  | 'unverified'
  | 'pending_review'
  | 'bureau_verified'
  | 'suspended'

export type RecordType = 'verified_partner' | 'sample_test_record'

export function isPublicBusiness(business: GofaBusiness) {
  return business.recordType === 'verified_partner' && business.verificationStatus === 'bureau_verified'
}

export type PriceBand = 'budget' | 'midrange' | 'premium' | 'custom_quote'

export interface BusinessCategoryMeta {
  slug: BusinessType
  label: LocalizedText
  description: LocalizedText
}

export interface GofaBusiness {
  slug: string
  businessType: BusinessType
  recordType: RecordType
  verificationStatus: VerificationStatus
  featured: boolean
  name: LocalizedText
  woreda: LocalizedText
  town: LocalizedText
  tagline: LocalizedText
  description: LocalizedText
  priceBand: PriceBand
  languagesSpoken: Array<'am' | 'en' | 'gof' | 'om'>
  servicesOffered: LocalizedText[]
  coordinates: {
    lat: number
    lng: number
  }
  addressLabel: LocalizedText
  contact: {
    whatsappNumber?: string
    telegramHandle?: string
    email?: string
    phone?: string
    website?: string
    inquiryEnabled: boolean
  }
  relatedDestinationSlugs: string[]
}

export const BUSINESS_CATEGORIES: BusinessCategoryMeta[] = [
  {
    slug: 'hotel',
    label: { en: 'Hotels', am: 'ሆቴሎች' },
    description: {
      en: 'Town hotels in Sawla and district centers serving visitors and delegations.',
      am: 'በሳውላ እና በወረዳ ማዕከላት ለጎብኚዎች አገልግሎት የሚሰጡ ሆቴሎች።',
    },
  },
  {
    slug: 'guesthouse',
    label: { en: 'Guesthouses & Eco-Lodges', am: 'እንግዳ ማረፊያዎች እና ኢኮ-ሎጆች' },
    description: {
      en: 'Highland guesthouses and community-hosted lodges near trekking ridges.',
      am: 'በደጋማ አካባቢዎች እና በእግር ጉዞ መንገዶች አቅራቢያ የሚገኙ እንግዳ ማረፊያዎች።',
    },
  },
  {
    slug: 'restaurant',
    label: { en: 'Restaurants', am: 'ምግብ ቤቶች' },
    description: {
      en: 'Traditional Gofa and Ethiopian dining serving highland dishes and fresh local produce.',
      am: 'ባህላዊ የጎፋ እና የኢትዮጵያ ምግቦችን የሚያቀርቡ ምግብ ቤቶች።',
    },
  },
  {
    slug: 'coffee_house',
    label: { en: 'Coffee Houses', am: 'ቡና ቤቶች' },
    description: {
      en: 'Traditional Buna ceremonies and freshly roasted highland coffee stops.',
      am: 'ባህላዊ የቡና ሥነ ሥርዓት እና ትኩስ የደጋ ቡና የሚቀርብባቸው ቦታዎች።',
    },
  },
  {
    slug: 'tour_operator',
    label: { en: 'Tour Operators', am: 'አስጎብኚ ድርጅቶች' },
    description: {
      en: 'Multi-day Gofa cultural, highland, and Maze wildlife corridor tour planners.',
      am: 'የጎፋ ባህላዊ፣ ደጋማ እና የማዜ የዱር እንስሳት ጉዞ አዘጋጅ ድርጅቶች።',
    },
  },
  {
    slug: 'local_guide',
    label: { en: 'Local Guides', am: 'የአካባቢ አስጎብኚዎች' },
    description: {
      en: 'Community-rooted trekking, heritage, and language guides across Gofa woredas.',
      am: 'በጎፋ ወረዳዎች የእግር ጉዞ፣ የታሪክ እና የባህል መሪዎች።',
    },
  },
  {
    slug: 'transport_4x4',
    label: { en: '4x4 Transport', am: '4x4 ትራንስፖርት' },
    description: {
      en: 'High-clearance 4x4 vehicles and drivers experienced on escarpment and ridge roads.',
      am: 'ለደጋ እና ለገደላማ መንገዶች ተስማሚ የሆኑ 4x4 ተሽከርካሪዎች እና ሾፌሮች።',
    },
  },
  {
    slug: 'dunguze_shop',
    label: { en: 'Dunguze & Artisan Shops', am: 'ዱንጉዜ እና የእጅ ሥራ ሱቆች' },
    description: {
      en: 'Handwoven Dunguze textiles, bamboo craftwork, and Gofa cultural cooperatives.',
      am: 'በእጅ የተሸመኑ የዱንጉዜ ልብሶች እና የጎፋ ባህላዊ የእጅ ሥራ ማህበራት።',
    },
  },
]

/**
 * NOTE ON DATA INTEGRITY (Master Prompt Section 5B):
 * Every entry below is explicitly tagged `recordType: 'sample_test_record'` and
 * `verificationStatus: 'pending_review'`. No real street addresses, live phone
 * numbers, ratings, or opening hours are fabricated. Contact fields intentionally
 * omit unverified live numbers until replaced by real verified Gofa businesses
 * through Payload CMS administration.
 */
export const GOFA_BUSINESSES: GofaBusiness[] = [
  {
    slug: 'sample-sawla-gateway-hotel',
    businessType: 'hotel',
    recordType: 'sample_test_record',
    verificationStatus: 'pending_review',
    featured: true,
    name: {
      en: 'Sawla Gateway Hotel [Sample Listing]',
      am: 'ሳውላ ጌትዌይ ሆቴል [የሙከራ ዝርዝር]',
    },
    woreda: { en: 'Sawla Town Administration', am: 'የሳውላ ከተማ አስተዳደር' },
    town: { en: 'Sawla', am: 'ሳውላ' },
    tagline: {
      en: 'Sample town-center hospitality listing for VisitGofa directory testing.',
      am: 'ለጎፋን ይጎብኙ ማውጫ ሙከራ የተዘጋጀ የከተማ ሆቴል ናሙና ዝርዝር።',
    },
    description: {
      en: 'Clearly labeled sample record demonstrating hotel schema fields, bilingual descriptions, and Sawla basecamp proximity. Replace with verified local hotel records in Payload CMS.',
      am: 'የሆቴል መረጃ አወቃቀርን እና የሁለት ቋንቋ መግለጫን ለመፈተሽ የተዘጋጀ የሙከራ ዝርዝር። በPayload CMS ውስጥ በተረጋገጡ እውነተኛ ሆቴሎች ይተካል።',
    },
    priceBand: 'midrange',
    languagesSpoken: ['am', 'en', 'gof'],
    servicesOffered: [
      { en: 'En-suite guest rooms (sample)', am: 'የግል መታጠቢያ ያላቸው ክፍሎች (ናሙና)' },
      { en: 'On-site dining room (sample)', am: 'የምግብ አዳራሽ (ናሙና)' },
      { en: 'Vehicle parking area (sample)', am: 'የመኪና ማቆሚያ (ናሙና)' },
    ],
    coordinates: { lat: 6.2994, lng: 36.8852 },
    addressLabel: {
      en: 'Sawla Town Area (Sample Coordinates — Not a Verified Street Address)',
      am: 'የሳውላ ከተማ አካባቢ (የሙከራ መጋጠሚያ — የተረጋገጠ አድራሻ አይደለም)',
    },
    contact: {
      email: 'sample-hotel@visitgofa.example.invalid',
      inquiryEnabled: true,
    },
    relatedDestinationSlugs: ['sawla-highland-skyline-and-market', 'ancient-gofa-royal-hilltop-heritage'],
  },
  {
    slug: 'sample-bulki-highland-guesthouse',
    businessType: 'guesthouse',
    recordType: 'sample_test_record',
    verificationStatus: 'pending_review',
    featured: true,
    name: {
      en: 'Bulki Cloud Ridge Guesthouse [Sample Listing]',
      am: 'ቡልኪ ደጋ እንግዳ ማረፊያ [የሙከራ ዝርዝር]',
    },
    woreda: { en: 'Gezei Gofa Woreda', am: 'ገዜ ጎፋ ወረዳ' },
    town: { en: 'Bulki', am: 'ቡልኪ' },
    tagline: {
      en: 'Sample highland guesthouse record near Gezei Gofa trekking corridors.',
      am: 'በገዜ ጎፋ የእግር ጉዞ መንገዶች አቅራቢያ የተዘጋጀ የእንግዳ ማረፊያ ናሙና ዝርዝር።',
    },
    description: {
      en: 'Clearly labeled sample record for testing highland guesthouse filters, elevation-corridor proximity, and inquiry workflows near Bulki.',
      am: 'በቡልኪ አካባቢ የሚገኙ እንግዳ ማረፊያዎችን ማጣሪያ እና የጥያቄ ቅጾችን ለመፈተሽ የተዘጋጀ የሙከራ ዝርዝር።',
    },
    priceBand: 'budget',
    languagesSpoken: ['am', 'gof', 'en'],
    servicesOffered: [
      { en: 'Highland lodge rooms (sample)', am: 'የደጋ ማረፊያ ክፍሎች (ናሙና)' },
      { en: 'Evening fireplace lounge (sample)', am: 'የምሽት እሳት ዳር ማረፊያ (ናሙና)' },
    ],
    coordinates: { lat: 6.3012, lng: 36.7945 },
    addressLabel: {
      en: 'Bulki Town Area, Gezei Gofa (Sample Coordinates)',
      am: 'ቡልኪ ከተማ አካባቢ፣ ገዜ ጎፋ (የሙከራ መጋጠሚያ)',
    },
    contact: {
      email: 'sample-guesthouse@visitgofa.example.invalid',
      inquiryEnabled: true,
    },
    relatedDestinationSlugs: ['bulki-and-gezei-gofa-cloud-ridges', 'oyda-cultural-villages-and-terraces'],
  },
  {
    slug: 'sample-sawla-cultural-kitchen',
    businessType: 'restaurant',
    recordType: 'sample_test_record',
    verificationStatus: 'pending_review',
    featured: false,
    name: {
      en: 'Gofa Heritage Kitchen [Sample Listing]',
      am: 'የጎፋ ባህላዊ ምግብ ቤት [የሙከራ ዝርዝር]',
    },
    woreda: { en: 'Sawla Town Administration', am: 'የሳውላ ከተማ አስተዳደር' },
    town: { en: 'Sawla', am: 'ሳውላ' },
    tagline: {
      en: 'Sample traditional dining listing for directory filtering and bilingual testing.',
      am: 'ለማውጫ ማጣሪያ እና ለሁለት ቋንቋ ሙከራ የተዘጋጀ የባህላዊ ምግብ ቤት ናሙና።',
    },
    description: {
      en: 'Clearly labeled sample record representing traditional Gofa culinary hospitality. Replace with verified local restaurant details before public launch.',
      am: 'ባህላዊ የጎፋ ምግብ አገልግሎትን ለመወከል የተዘጋጀ የሙከራ ዝርዝር። ከመጀመሩ በፊት በተረጋገጡ እውነተኛ ምግብ ቤቶች ይተካል።',
    },
    priceBand: 'budget',
    languagesSpoken: ['am', 'gof'],
    servicesOffered: [
      { en: 'Traditional Ethiopian & Gofa platters (sample)', am: 'ባህላዊ የኢትዮጵያ እና የጎፋ ምግቦች (ናሙና)' },
      { en: 'Group meal reservations (sample)', am: 'የቡድን ምግብ ትዕዛዝ (ናሙና)' },
    ],
    coordinates: { lat: 6.301, lng: 36.887 },
    addressLabel: {
      en: 'Sawla Town Area (Sample Coordinates)',
      am: 'የሳውላ ከተማ አካባቢ (የሙከራ መጋጠሚያ)',
    },
    contact: {
      email: 'sample-restaurant@visitgofa.example.invalid',
      inquiryEnabled: true,
    },
    relatedDestinationSlugs: ['sawla-highland-skyline-and-market'],
  },
  {
    slug: 'sample-oyda-buna-house',
    businessType: 'coffee_house',
    recordType: 'sample_test_record',
    verificationStatus: 'pending_review',
    featured: false,
    name: {
      en: 'Oyda Highland Buna House [Sample Listing]',
      am: 'የኦይዳ ደጋ ቡና ቤት [የሙከራ ዝርዝር]',
    },
    woreda: { en: 'Oyda Woreda', am: 'ኦይዳ ወረዳ' },
    town: { en: 'Oyda', am: 'ኦይዳ' },
    tagline: {
      en: 'Sample coffee ceremony listing showcasing highland Buna experiences.',
      am: 'የደጋ ቡና ሥነ ሥርዓትን ለማሳየት የተዘጋጀ የሙከራ ዝርዝር።',
    },
    description: {
      en: 'Clearly labeled sample record for testing the Coffee House directory category and Oyda cultural trail connections.',
      am: 'የቡና ቤት ምድብን እና የኦይዳ ባህላዊ መንገድ ግንኙነትን ለመፈተሽ የተዘጋጀ የሙከራ ዝርዝር።',
    },
    priceBand: 'budget',
    languagesSpoken: ['am', 'gof'],
    servicesOffered: [
      { en: 'Traditional Buna ceremony (sample)', am: 'ባህላዊ የቡና ሥነ ሥርዓት (ናሙና)' },
      { en: 'Local honey & highland snacks (sample)', am: 'የአካባቢ ማር እና ቁርስ (ናሙና)' },
    ],
    coordinates: { lat: 6.224, lng: 36.812 },
    addressLabel: {
      en: 'Oyda Woreda Area (Sample Coordinates)',
      am: 'ኦይዳ ወረዳ አካባቢ (የሙከራ መጋጠሚያ)',
    },
    contact: {
      email: 'sample-coffee@visitgofa.example.invalid',
      inquiryEnabled: true,
    },
    relatedDestinationSlugs: ['oyda-cultural-villages-and-terraces', 'bulki-and-gezei-gofa-cloud-ridges'],
  },
  {
    slug: 'sample-gofa-expeditions-operator',
    businessType: 'tour_operator',
    recordType: 'sample_test_record',
    verificationStatus: 'pending_review',
    featured: true,
    name: {
      en: 'Gofa Highland & Savanna Tours [Sample Listing]',
      am: 'የጎፋ ደጋ እና ሳቫና አስጎብኚ [የሙከራ ዝርዝር]',
    },
    woreda: { en: 'Sawla Town Administration', am: 'የሳውላ ከተማ አስተዳደር' },
    town: { en: 'Sawla', am: 'ሳውላ' },
    tagline: {
      en: 'Sample tour operator record for multi-day Gofa itineraries and inquiry testing.',
      am: 'የብዙ ቀናት የጎፋ ጉዞዎችን እና የጥያቄ ቅጾችን ለመፈተሽ የተዘጋጀ የሙከራ ዝርዝር።',
    },
    description: {
      en: 'Clearly labeled sample record demonstrating tour operator profiles linked to Sawla, Bulki, Maze Valley, and Melo Koza.',
      am: 'ከሳውላ፣ ቡልኪ፣ ማዜ ሸለቆ እና ሜሎ ኮዛ ጋር የተያያዙ አስጎብኚ ድርጅቶችን መረጃ ለመፈተሽ የተዘጋጀ የሙከራ ዝርዝር።',
    },
    priceBand: 'custom_quote',
    languagesSpoken: ['am', 'en', 'gof'],
    servicesOffered: [
      { en: 'Custom 2–7 day Gofa circuits (sample)', am: 'የ2–7 ቀናት የጎፋ ጉዞ ዝግጅት (ናሙና)' },
      { en: 'Maze wildlife corridor logistics (sample)', am: 'የማዜ የዱር እንስሳት ጉዞ ሎጂስቲክስ (ናሙና)' },
    ],
    coordinates: { lat: 6.2985, lng: 36.884 },
    addressLabel: {
      en: 'Sawla Town Area (Sample Coordinates)',
      am: 'የሳውላ ከተማ አካባቢ (የሙከራ መጋጠሚያ)',
    },
    contact: {
      email: 'sample-tours@visitgofa.example.invalid',
      inquiryEnabled: true,
    },
    relatedDestinationSlugs: ['sawla-highland-skyline-and-market', 'maze-valley-wildlife-corridor-zala', 'melo-koza-omo-gorge-escarpment'],
  },
  {
    slug: 'sample-demba-gofa-heritage-guide',
    businessType: 'local_guide',
    recordType: 'sample_test_record',
    verificationStatus: 'pending_review',
    featured: false,
    name: {
      en: 'Demba Gofa Community Guide Collective [Sample Listing]',
      am: 'የደምባ ጎፋ የአካባቢ አስጎብኚዎች [የሙከራ ዝርዝር]',
    },
    woreda: { en: 'Demba Gofa Woreda', am: 'ደምባ ጎፋ ወረዳ' },
    town: { en: 'Sawla / Demba Gofa', am: 'ሳውላ / ደምባ ጎፋ' },
    tagline: {
      en: 'Sample local guide profile for heritage hilltop and highland trail walks.',
      am: 'ለታሪካዊ ኮረብታ እና ለደጋ የእግር ጉዞዎች የተዘጋጀ የአካባቢ አስጎብኚ ናሙና ዝርዝር።',
    },
    description: {
      en: 'Clearly labeled sample record for testing local guide directory listings and destination-linked guide recommendations.',
      am: 'የአካባቢ አስጎብኚዎች ማውጫ እና ከመዳረሻዎች ጋር ያለውን ግንኙነት ለመፈተሽ የተዘጋጀ የሙከራ ዝርዝር።',
    },
    priceBand: 'budget',
    languagesSpoken: ['am', 'en', 'gof'],
    servicesOffered: [
      { en: 'Royal hilltop heritage walks (sample)', am: 'የታሪካዊ ኮረብታ የእግር ጉዞ መሪነት (ናሙና)' },
      { en: 'Cultural interpretation in Gofatho, Amharic & English (sample)', am: 'በጎፋቶ፣ አማርኛ እና እንግሊዝኛ ባህላዊ ማብራሪያ (ናሙና)' },
    ],
    coordinates: { lat: 6.332, lng: 36.871 },
    addressLabel: {
      en: 'Demba Gofa Woreda Area (Sample Coordinates)',
      am: 'ደምባ ጎፋ ወረዳ አካባቢ (የሙከራ መጋጠሚያ)',
    },
    contact: {
      email: 'sample-guide@visitgofa.example.invalid',
      inquiryEnabled: true,
    },
    relatedDestinationSlugs: ['ancient-gofa-royal-hilltop-heritage', 'sawla-highland-skyline-and-market'],
  },
  {
    slug: 'sample-gofa-4x4-overland',
    businessType: 'transport_4x4',
    recordType: 'sample_test_record',
    verificationStatus: 'pending_review',
    featured: false,
    name: {
      en: 'Gofa Escarpment 4x4 Transport [Sample Listing]',
      am: 'የጎፋ 4x4 ትራንስፖርት [የሙከራ ዝርዝር]',
    },
    woreda: { en: 'Sawla Town Administration', am: 'የሳውላ ከተማ አስተዳደር' },
    town: { en: 'Sawla', am: 'ሳውላ' },
    tagline: {
      en: 'Sample 4x4 vehicle provider record for Melo Koza and Maze corridor routes.',
      am: 'ለሜሎ ኮዛ እና ለማዜ መንገዶች የተዘጋጀ የ4x4 ትራንስፖርት ናሙና ዝርዝር።',
    },
    description: {
      en: 'Clearly labeled sample record for testing 4x4 transport filters and overland route planning.',
      am: 'የ4x4 ትራንስፖርት ማጣሪያዎችን እና የመንገድ እቅድን ለመፈተሽ የተዘጋጀ የሙከራ ዝርዝር።',
    },
    priceBand: 'custom_quote',
    languagesSpoken: ['am', 'gof', 'en'],
    servicesOffered: [
      { en: '4x4 highland & escarpment transfers (sample)', am: 'የደጋ እና ገደላማ መንገድ 4x4 ጉዞ (ናሙና)' },
      { en: 'Full-day driver charter (sample)', am: 'የሙሉ ቀን ሹፌር እና ተሽከርካሪ ኪራይ (ናሙና)' },
    ],
    coordinates: { lat: 6.297, lng: 36.889 },
    addressLabel: {
      en: 'Sawla Town Area (Sample Coordinates)',
      am: 'የሳውላ ከተማ አካባቢ (የሙከራ መጋጠሚያ)',
    },
    contact: {
      email: 'sample-4x4@visitgofa.example.invalid',
      inquiryEnabled: true,
    },
    relatedDestinationSlugs: ['melo-koza-omo-gorge-escarpment', 'maze-valley-wildlife-corridor-zala', 'bulki-and-gezei-gofa-cloud-ridges'],
  },
  {
    slug: 'sample-dunguze-weaving-coop',
    businessType: 'dunguze_shop',
    recordType: 'sample_test_record',
    verificationStatus: 'pending_review',
    featured: true,
    name: {
      en: 'Gofa Dunguze Weavers Cooperative [Sample Listing]',
      am: 'የጎፋ ዱንጉዜ ሸማኔዎች ማህበር [የሙከራ ዝርዝር]',
    },
    woreda: { en: 'Gezei Gofa Woreda', am: 'ገዜ ጎፋ ወረዳ' },
    town: { en: 'Bulki', am: 'ቡልኪ' },
    tagline: {
      en: 'Sample artisan cooperative record highlighting traditional Dunguze handwoven textiles.',
      am: 'ባህላዊ የዱንጉዜ ሽመና ልብሶችን ለማሳየት የተዘጋጀ የሙከራ ዝርዝር።',
    },
    description: {
      en: 'Clearly labeled sample record for testing the Dunguze & Artisan Shop category. Replace with verified weaver cooperatives upon onboarding.',
      am: 'የዱንጉዜ እና የእጅ ሥራ ሱቆች ምድብን ለመፈተሽ የተዘጋጀ የሙከራ ዝርዝር። በተረጋገጡ የሸማኔ ማህበራት ይተካል።',
    },
    priceBand: 'midrange',
    languagesSpoken: ['am', 'gof'],
    servicesOffered: [
      { en: 'Handwoven Dunguze textiles (sample)', am: 'በእጅ የተሸመኑ የዱንጉዜ ልብሶች (ናሙና)' },
      { en: 'Weaving demonstration visits (sample)', am: 'የሽመና ሥራ ጉብኝት (ናሙና)' },
    ],
    coordinates: { lat: 6.3025, lng: 36.796 },
    addressLabel: {
      en: 'Bulki Town Area, Gezei Gofa (Sample Coordinates)',
      am: 'ቡልኪ ከተማ አካባቢ፣ ገዜ ጎፋ (የሙከራ መጋጠሚያ)',
    },
    contact: {
      email: 'sample-dunguze@visitgofa.example.invalid',
      inquiryEnabled: true,
    },
    relatedDestinationSlugs: ['bulki-and-gezei-gofa-cloud-ridges', 'sawla-highland-skyline-and-market'],
  },
]

export function getBusinessBySlug(slug: string): GofaBusiness | undefined {
  return GOFA_BUSINESSES.find((b) => b.slug === slug)
}
