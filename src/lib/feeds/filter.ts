// Keeps feed items that are about places, culture or tourism, in English or
// Amharic, so general government news stays out. The zone's name alone is not
// enough, because nearly every item from its channels mentions it.

const INCLUDE = [
  'sawla', 'ሳውላ', 'bulki', 'ቡልቂ', 'oyda', 'ኦይዳ', 'gaze', 'ጋዜ',
  'masqala', 'maskala', 'ማስቃላ', 'መስቃላ', 'kawucha', 'ካውቻ', 'saro', 'ሳሮ', 'maze', 'ማዜ',
  'melo', 'መሎ', 'zala', 'ዛላ', 'galma', 'ገልማ', 'tourism', 'tourist', 'ቱሪዝም', 'ቱሪስት',
  'festival', 'ፌስቲቫል', 'በዓል', 'culture', 'ባህል', 'heritage', 'ቅርስ', 'waterfall', 'ፏፏቴ',
  'forest', 'ደን', 'park', 'ፓርክ', 'hiking', 'hike', 'የእግር ጉዞ',
]

// Topics that are not visitor news, even when they mention Gofa.
const EXCLUDE = ['landslide', 'ናዳ', 'የመሬት መንሸራተት', 'funeral', 'ቀብር', 'condolence', 'ሀዘን', 'ሐዘን']

export function matchesGofaTopic(text: string) {
  const t = text.toLowerCase()
  if (EXCLUDE.some((w) => t.includes(w))) return false
  return INCLUDE.some((w) => t.includes(w))
}
