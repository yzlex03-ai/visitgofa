/**
 * Master Prompt Section 10B compliance:
 * "Clearly flag culturally sensitive translations that need specialist human linguistic review."
 *
 * This registry documents cultural, historical, toponymic, ethnonymic, practical etiquette, and AI grounding terms
 * rendered in Amharic (Ge'ez script) and English across VisitGofa.com that should be reviewed by
 * Gofa Zone Culture & Tourism Bureau and Oyda linguistic specialists before final public launch.
 */

export interface LinguisticReviewEntry {
  id: string
  category:
    | 'royal_title_and_history'
    | 'cultural_festival'
    | 'textile_and_craft'
    | 'toponym_and_woreda'
    | 'language_and_ethnonym'
    | 'culinary_and_agriculture'
    | 'seasonal_and_itinerary_terminology'
    | 'ai_assistant_and_rag_grounding'
    | 'practical_etiquette_and_safety'
    | 'guide_booking_and_bureau_protocol'
  englishTerm: string
  currentAmharicRendering: string
  sourceFiles: string[]
  reviewPriority: 'high' | 'medium'
  rationaleForHumanReview: string
}

export const AMHARIC_LINGUISTIC_REVIEW_FLAGS: LinguisticReviewEntry[] = [
  {
    id: 'LR-01-KAWO',
    category: 'royal_title_and_history',
    englishTerm: 'Kawo (Traditional Gofa Royal Title)',
    currentAmharicRendering: 'ካዎ (የጎፋ ባህላዊ የንጉሥ ማዕረግ)',
    sourceFiles: [
      'src/data/gofa-destinations.ts',
      'src/data/gofa-stories-events.ts',
      'src/data/gofa-itineraries.ts',
    ],
    reviewPriority: 'high',
    rationaleForHumanReview:
      'Confirm the preferred Ge’ez orthography and honorific phrasing for the historical Kawo royal lineage of Demba Gofa and Gezei Gofa with local historians and elders.',
  },
  {
    id: 'LR-02-GAZZE-MASKALA',
    category: 'cultural_festival',
    englishTerm: 'Gazze / Gazze Maskala New Year & Seasonal Festival',
    currentAmharicRendering: 'ጋዜ / የጋዜ መስቀል በዓል',
    sourceFiles: [
      'messages/am.json',
      'src/data/gofa-stories-events.ts',
      'src/data/gofa-itineraries.ts',
    ],
    reviewPriority: 'high',
    rationaleForHumanReview:
      'Verify whether Gofa Zone official publications prefer "ጋዜ" or "ጋዜ መስቀላ" in Amharic headers and seasonal festival calendars.',
  },
  {
    id: 'LR-03-DUNGUZE',
    category: 'textile_and_craft',
    englishTerm: 'Dunguze Handwoven Textile Pattern',
    currentAmharicRendering: 'ዱንጉዜ (የጎፋ ባህላዊ የሸማ ጥበብ)',
    sourceFiles: [
      'messages/am.json',
      'src/data/gofa-businesses.ts',
      'src/data/gofa-stories-events.ts',
      'src/data/gofa-itineraries.ts',
    ],
    reviewPriority: 'high',
    rationaleForHumanReview:
      'Confirm standardized Amharic spelling ("ዱንጉዜ" vs. "ድንጉዜ") and weaving terminology with Gofa weaver cooperatives.',
  },
  {
    id: 'LR-04-GOFATHO-OYDA',
    category: 'language_and_ethnonym',
    englishTerm: 'Gofatho & Oyda language names',
    currentAmharicRendering: 'ጎፋቶ / ጎፋኛ እና ኦይዳ / ኦይዳኛ',
    sourceFiles: [
      'src/collections/Businesses.ts',
      'src/data/gofa-businesses.ts',
      'src/components/BusinessDirectoryExplorer.tsx',
    ],
    reviewPriority: 'high',
    rationaleForHumanReview:
      'Confirm whether directory language badges should display endonym "ጎፋቶ" (Gofatho) or Amharic exonym "ጎፋኛ" alongside "ኦይዳኛ".',
  },
  {
    id: 'LR-05-BULKI-GEZEI-GOFA',
    category: 'toponym_and_woreda',
    englishTerm: 'Bulki / Gezei Gofa & Melo Koza / Laha toponyms',
    currentAmharicRendering: 'ቡልቂ / ቡልኪ (ገዜ ጎፋ ወረዳ) እና መሎ ኮዛ / ሜሎ ኮዛ (ላሃ)',
    sourceFiles: [
      'messages/am.json',
      'src/data/gofa-destinations.ts',
      'src/data/gofa-businesses.ts',
      'src/data/gofa-itineraries.ts',
    ],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Harmonize Ge’ez spelling between "ቡልቂ" and "ቡልኪ" and between "መሎ ኮዛ" and "ሜሎ ኮዛ" across all administrative woreda labels.',
  },
  {
    id: 'LR-06-KORARIMA-WHITE-HONEY',
    category: 'culinary_and_agriculture',
    englishTerm: 'Highland White Honey & Forest Korarima (Ethiopian Cardamom)',
    currentAmharicRendering: 'የደጋ ነጭ ማር እና የደን ኮረሪማ',
    sourceFiles: [
      'messages/am.json',
      'src/data/gofa-stories-events.ts',
      'src/data/gofa-itineraries.ts',
    ],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Verify local Gofa agricultural cooperative terminology for highland flora honey varieties and wild forest korarima.',
  },
  {
    id: 'LR-07-SEASONAL-CALENDAR',
    category: 'seasonal_and_itinerary_terminology',
    englishTerm: 'Ethiopian Highland Seasonal Windows (Bega, Belg, Kiremt) in Gofa Zone',
    currentAmharicRendering: 'የበጋ ደጋማ ወቅት (ጥቅምት–የካቲት)፣ የበልግ አረንጓዴ ወቅት (መጋቢት–ግንቦት)፣ የክረምት ዝናብ ወቅት (ሰኔ–መስከረም)',
    sourceFiles: [
      'src/data/gofa-itineraries.ts',
      'messages/am.json',
    ],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Confirm that local Gofa agro-ecological zone terminology (Dega / Wurch / Woina Dega / Kola) and seasonal rainfall advisories align with South Ethiopia Regional State meteorological usage.',
  },
  {
    id: 'LR-08-OVERLAND-CORRIDOR-TERMS',
    category: 'seasonal_and_itinerary_terminology',
    englishTerm: 'Provenance & Non-Binding Planning Estimate Disclaimers',
    currentAmharicRendering: 'የተረጋገጠ የመስመር ልኬት (Verified Corridor Measurement) vs. ለእቅድ ግምት ብቻ (Planning Estimate Only)',
    sourceFiles: [
      'src/data/gofa-itineraries.ts',
      'src/components/GofaItineraryBuilder.tsx',
      'messages/am.json',
    ],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Verify that the Amharic legal/consumer disclaimer phrasing clearly communicates that ETB and USD figures are illustrative planning estimates rather than binding supplier quotations.',
  },
  {
    id: 'LR-09-AI-ASSISTANT-GROUNDING-TERMS',
    category: 'ai_assistant_and_rag_grounding',
    englishTerm: 'Grounded Bilingual RAG & Source-Verification Phrasing',
    currentAmharicRendering: 'በምንጭ የተረጋገጠ የሁለት ቋንቋ RAG · የምንጭ ማረጋገጫ እና ትክክለኛ መረጃ ዋስትና',
    sourceFiles: [
      'messages/am.json',
      'src/lib/rag.ts',
    ],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Confirm with Amharic technical editors that the conversational AI assistant header and source-grounding guarantee read naturally for Ethiopian domestic travelers.',
  },
  {
    id: 'LR-10-SEARCH-PROVENANCE-LABELS',
    category: 'ai_assistant_and_rag_grounding',
    englishTerm: 'AI Citation Provenance Badges & Anti-Fabrication Refusal Notice',
    currentAmharicRendering: 'የተረጋገጠ የመድረኩ ምንጭ / ለእቅድ ግምት ብቻ / የሙከራ መዝገብ',
    sourceFiles: [
      'src/lib/rag.ts',
      'messages/am.json',
    ],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Verify that the Amharic prompt-injection refusal notice and citation provenance badges clearly distinguish bureau-verified editorial content from sample directory records.',
  },
  {
    id: 'LR-11-PHOTOGRAPHY-CONSENT-ETIQUETTE',
    category: 'practical_etiquette_and_safety',
    englishTerm: 'Explicit Photography Consent, Sacred Kawo Groves & Customary Elders’ Stewardship',
    currentAmharicRendering: 'በግልጽ ፈቃድ መጠየቅ · የተቀደሱ የነገሥታት ስፍራዎች ክብር እና የሀገር ሽማግሌዎች መመሪያ',
    sourceFiles: [
      'src/data/gofa-practical.ts',
      'src/components/PracticalLogisticsExplorer.tsx',
      'messages/am.json',
    ],
    reviewPriority: 'high',
    rationaleForHumanReview:
      'Confirm with Gofa Zone Culture & Tourism Bureau and community elders in Demba Gofa, Gezei Gofa, and Oyda that the Amharic phrasing for visitor photography consent and sacred grove stewardship reflects local customary protocols.',
  },
  {
    id: 'LR-12-ALTITUDE-WILDLIFE-SCOUT-SAFETY',
    category: 'practical_etiquette_and_safety',
    englishTerm: 'Highland Acclimatization, Armed Wildlife Scout Registration & Non-Fabrication Verification Notice',
    currentAmharicRendering: 'የከፍታ ልዩነት ልምምድ · የታጠቀ የፓርክ ስካውት ምዝገባ እና የመረጃ ትክክለኛነት መርህ',
    sourceFiles: [
      'src/data/gofa-practical.ts',
      'src/app/[locale]/plan/page.tsx',
      'messages/am.json',
    ],
    reviewPriority: 'high',
    rationaleForHumanReview:
      'Verify with Maze National Park wardens and Gofa Zone Tourism Bureau officials that the Amharic safety terminology for Swayne’s Hartebeest 50m observation distance, scout registration, and unverified contact non-fabrication disclaimers is authoritative.',
  },
  {
    id: 'LR-13-UNCONFIRMED-GUIDE-BOOKING-DISCLAIMER',
    category: 'guide_booking_and_bureau_protocol',
    englishTerm: 'Unconfirmed Guide / Wildlife Scout Booking-Request Status Disclaimer',
    currentAmharicRendering: 'ያልተረጋገጠ የአስጎብኚ ጥያቄ (Unconfirmed Request) · በሳውላ የቱሪዝም መምሪያ የሚረጋገጥ',
    sourceFiles: [
      'src/collections/GuideBookingRequests.ts',
      'messages/am.json',
    ],
    reviewPriority: 'high',
    rationaleForHumanReview:
      'Confirm with Gofa Zone Culture & Tourism Bureau legal/visitor-services staff that the Amharic notice clearly explains that online submissions are unconfirmed booking requests pending in-person or bureau-desk guide matching.',
  },
  {
    id: 'LR-14-FOUR-LANGUAGE-INTERPRETATION-LABELS',
    category: 'guide_booking_and_bureau_protocol',
    englishTerm: 'Quad-Language Guide Interpretation Selector (Gofatho, Oyda, Amharic, English)',
    currentAmharicRendering: 'የሚፈለጉ የትርጉም ቋንቋዎች፦ ጎፋቶ (Gofatho)፣ ኦይዳኛ (Oyda)፣ አማርኛ (Amharic)፣ እንግሊዝኛ (English)',
    sourceFiles: [
      'src/collections/GuideBookingRequests.ts',
    ],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Confirm consistent endonym/exonym display across guide accreditation badges and booking-request language selectors.',
  },
  {
    id: 'LR-15-ZONE-PHOTO-ALT-AND-NEW-PLACES',
    category: 'toponym_and_woreda',
    englishTerm: 'Zone photo alt text and four places added from the Tourism Department’s posts',
    currentAmharicRendering: 'የሲሎ ጥብቅ ደን፣ የኦሞ ወንዝ በደምባ ጎፋ፣ የገልታ ቅዱስ ሚካኤል ቤተ ክርስቲያን፣ የኡባ ደብረ ፀሐይ ሙዝየም፣ የቱርሞ መንትያ ፏፏቴ',
    sourceFiles: [
      'scripts/photo-import/selection.json',
      'src/data/gofa-photos.ts',
      'src/data/gofa-zone-places.ts',
      'messages/am.json',
    ],
    reviewPriority: 'high',
    rationaleForHumanReview:
      'Machine-drafted Amharic alt text and place descriptions. Check place-name spellings (Melo Gada, Feleha Koysha, Gelta, Uba Debre Tsehay, Turmo, Toba, Kintti Shallo, Dubdube; Kintti Shallo follows the department’s 16 Sep 2026 caption, ቅንጢ ሻሎ, and Dubdube’s ዱብዱቤ is a draft not yet checked against its post) against the Tourism Department’s own spelling, and confirm the photo credit wording.',
  },
  {
    id: 'LR-16-GOFA-IN-PICTURES',
    category: 'toponym_and_woreda',
    englishTerm: 'Gofa in pictures (photo gallery page title, introduction and links)',
    currentAmharicRendering: 'ጎፋ በፎቶ፤ በፎቶ ማዕከሉ ያሉ ቦታዎች፤ ስለዚህ ቦታ',
    sourceFiles: ['messages/am.json', 'src/app/[locale]/gallery/page.tsx', 'src/components/Footer.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic for the gallery page title, introduction, place list label and footer link. Check that “ጎፋ በፎቶ” reads naturally as a page title and that the introduction states the Communication Office’s permission accurately.',
  },
  {
    id: 'LR-17-CULTURE-AND-HERITAGE-PAGE',
    category: 'language_and_ethnonym',
    englishTerm: 'Culture and heritage page (title, introduction, section headings and links)',
    currentAmharicRendering: 'ባህልና ቅርስ፤ በዓላት፤ የእምነትና የታሪክ ቦታዎች፤ የገበያ ሕይወት፤ መመሪያውን ያንብቡ፤ መቼ፦',
    sourceFiles: ['messages/am.json', 'src/app/[locale]/culture/page.tsx', 'src/app/[locale]/about/page.tsx', 'src/components/Footer.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic for the culture page’s title, introduction, section headings, guide link, footer link and the About page link. Check that “የእምነትና የታሪክ ቦታዎች” fits a church and a museum together, and that the introduction reads naturally.',
  },
  {
    id: 'LR-18-GOFA-MONTH-BY-MONTH',
    category: 'seasonal_and_itinerary_terminology',
    englishTerm: 'Gofa month by month (page title, introduction, labels, Masqala note and links)',
    currentAmharicRendering: 'ጎፋ በየወሩ፤ መንገዶች፦፤ በዓል፤ ምንጭ፦ የጎፋ ዞን ቱሪዝም መምሪያ፤ በዚህ ወር የወጣ፤ በየወሩ',
    sourceFiles: ['messages/am.json', 'src/data/gofa-months.ts', 'src/app/[locale]/plan/when-to-go/page.tsx', 'src/components/Footer.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic for the month page and its Masqala note. Gregorian month names come from the browser’s Amharic calendar names (ጃንዋሪ …): check whether readers expect Ethiopian months beside them. The trip planner’s season ranges (ጥቅምት – የካቲት for October to February) use Ethiopian month names for Gregorian months and may need rewording.',
  },
  {
    id: 'LR-19-GOFA-BY-AREA',
    category: 'toponym_and_woreda',
    englishTerm: 'Gofa by area (page title, introduction, unconfirmed-woreda heading, map note and links)',
    currentAmharicRendering: 'ጎፋ በአካባቢ፤ አካባቢዎች፤ ወረዳው ገና የሚረጋገጥ፤ በካርታው ላይ ይመልከቱ፤ ቦታዎች በአካባቢ',
    sourceFiles: ['messages/am.json', 'src/app/[locale]/areas/page.tsx', 'src/app/[locale]/destinations/page.tsx', 'src/components/Footer.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic for the area page. The section names are the guides’ own woreda labels (ሳውላ, ገዜ ጎፋ, የማዜ አካባቢ, መሎ ኮዛ, ኦይዳ, ገልማ, መሎ ጋዳ, ደምባ ጎፋ, ዛላ, ኡባ ደብረ ፀሐይ): check their spelling and whether Sawla, Galma and the Maze area should be named as woredas, town administrations or areas.',
  },
  {
    id: 'LR-20-TRAVEL-WITH-CARE',
    category: 'seasonal_and_itinerary_terminology',
    englishTerm: 'Travel with care in Gofa (page title, introduction, list heading, source label and links)',
    currentAmharicRendering: 'ጎፋን በጥንቃቄ ይጎብኙ፤ በጥንቃቄ እንዴት እንደሚጓዙ፤ ከጉዞ ምክሩ፤ የጉዞ ቃል ኪዳኑን ያንብቡ፤ የጉዞ ቃል ኪዳን',
    sourceFiles: ['messages/am.json', 'src/app/[locale]/plan/travel-with-care/page.tsx', 'src/components/Footer.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic for the travel promise page and its links. Check whether “ቃል ኪዳን” (promise) reads naturally for a visitor pledge or sounds too solemn. The eight promise lines themselves are the existing travel-tip lines and are covered by earlier reviews.',
  },
  {
    id: 'LR-21-FOLLOW-THE-ZONE',
    category: 'toponym_and_woreda',
    englishTerm: 'Follow the zone (footer heading, link wording and homepage note)',
    currentAmharicRendering: 'ዞኑን ይከተሉ፤ {name} በ{platform}፤ የዞኑ ቱሪዝም መምሪያ ከመላው ጎፋ ዜናዎችንና ፎቶዎችን በራሱ ገጽ ያወጣል።',
    sourceFiles: ['messages/am.json', 'src/components/Footer.tsx', 'src/app/[locale]/page.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic for the follow links. Check that “የጎፋ ዞን ቱሪዝም መምሪያ በFacebook” reads naturally (or whether ፌስቡክ should be written in Ge’ez), and that the homepage note reads naturally.',
  },
  {
    id: 'LR-22-ZONE-PAGE-NAMES',
    category: 'toponym_and_woreda',
    englishTerm: 'Names of the zone offices’ pages in the follow links, and the homepage follow note',
    currentAmharicRendering: 'የጎፋ ዞን ኮሙኒኬሽን ጉዳዮች፤ ጎፋ ቴሌቪዥን፤ ጎፋ ቲቪ፤ የጎፋ ዞን አስተዳደር፤ የዞኑ መሥሪያ ቤቶች ዜናዎችን፣ ፎቶዎችንና ቪዲዮዎችን በራሳቸው ገጾች ያወጣሉ።',
    sourceFiles: ['src/data/gofa-official-pages.ts', 'messages/am.json'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic names for the four pages. Use each office’s own Amharic name as it appears on its page (for example, whether Communication Affairs is “ኮሙኒኬሽን ጉዳዮች መምሪያ”).',
  },
  {
    id: 'LR-23-TRIP-SHEET',
    category: 'seasonal_and_itinerary_terminology',
    englishTerm: 'My trip sheet (page, save button and messages)',
    currentAmharicRendering: 'የጉዞ ዝርዝሬ፤ በጉዞ ዝርዝሬ አስቀምጥ፤ ተቀምጧል፤ አስወግድ፤ ዝርዝሩን አጽዳ፤ ያትሙ ወይም እንደ PDF ያስቀምጡ',
    sourceFiles: ['messages/am.json', 'src/app/[locale]/plan/saved/page.tsx', 'src/components/SavePlaceButton.tsx', 'src/components/SavedPlacesSheet.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic for the saved-places trip sheet. Check that “የጉዞ ዝርዝሬ” works as the name of a personal saved list, that the button text reads as an action, and the privacy line.',
  },
  {
    id: 'LR-24-SEARCH-GUIDE-PAGES',
    category: 'seasonal_and_itinerary_terminology',
    englishTerm: 'Guide pages (search filter) and the Amharic search words for them',
    currentAmharicRendering: 'የመመሪያ ገጾች፤ ፍለጋ ቃላት፦ ወር፣ ወቅት፣ ወረዳ፣ ፎቶ፣ ምስል፣ ጥንቃቄ፣ ቃል ኪዳን፣ ዜና፣ ኢሜይል፣ ስልክ',
    sourceFiles: ['messages/am.json', 'src/data/gofa-site-pages.ts'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted filter name on the search page, and the hidden Amharic words that find each guide page. Check the filter name reads naturally, and add any word an Amharic speaker would type to find the photo, month, area or travel-care pages.',
  },
  {
    id: 'LR-25-TRIP-SHEET-OFFLINE',
    category: 'seasonal_and_itinerary_terminology',
    englishTerm: 'Once you’ve opened your trip sheet here, it also opens on this device without a signal.',
    currentAmharicRendering: 'ይህን የጉዞ ዝርዝር አንድ ጊዜ እዚህ ከከፈቱት በኋላ በዚህ መሣሪያ ላይ ያለ ኢንተርኔት ይከፈታል።',
    sourceFiles: ['messages/am.json', 'src/components/TripSheetOffline.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic for the line that says the trip sheet opens without a signal. Check that “ያለ ኢንተርኔት” is the natural way to say no signal or no data, and that the sentence reads well.',
  },
  {
    id: 'LR-26-MAP-PREVIEW',
    category: 'seasonal_and_itinerary_terminology',
    englishTerm: 'Drawn map note and "Open the full map" button on the map page',
    currentAmharicRendering: 'ቦታዎቹ የት እንዳሉ የሚያሳይ ቀላል ሥዕል፤ ቦታዎቹ ግምታዊ ናቸው። ሙሉው ካርታ የመሬት አቀማመጥና መንገዶችን ያሳያል፤ ተጨማሪ ዳታ ይጠቀማል።  ቁልፍ፦ ሙሉውን ካርታ ይክፈቱ',
    sourceFiles: ['messages/am.json', 'src/components/GofaMapExplorer.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic for the note under the drawn map and its button. Check that “ሥዕል” reads as a simple drawn map, and that “ተጨማሪ ዳታ” is the everyday way to say it uses more mobile data.',
  },
  {
    id: 'LR-27-WIKIPEDIA-LINK',
    category: 'seasonal_and_itinerary_terminology',
    englishTerm: 'Line before the Wikipedia link on the Sawla and Maze National Park pages',
    currentAmharicRendering: 'ይህ ቦታ በዊኪፔዲያ፤ የዚህ መመሪያ ምንጭ አይደለም፦',
    sourceFiles: ['messages/am.json', 'src/app/[locale]/destinations/[slug]/page.tsx'],
    reviewPriority: 'medium',
    rationaleForHumanReview:
      'Machine-drafted Amharic. It should say plainly that the link is the same place on Wikipedia and that Wikipedia is not one of the guide’s sources.',
  },
]
