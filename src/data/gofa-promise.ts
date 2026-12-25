import type { LocalizedText } from '@/data/gofa-destinations'
import {
  GOFA_PRACTICAL_GUIDES,
  type GofaPracticalGuide,
  type PracticalGuideTopic,
} from '@/data/gofa-practical'

// The travel promise adds no new advice: each line is taken, word for word,
// from one of VisitGofa's travel tips, and links back to it.
interface PromiseSource {
  guide: string
  pick: (guide: GofaPracticalGuide) => LocalizedText | undefined
}

const SOURCES: PromiseSource[] = [
  { guide: 'cultural-etiquette-and-photography-consent', pick: (g) => g.keyTakeaways[0] },
  { guide: 'cultural-etiquette-and-photography-consent', pick: (g) => g.keyTakeaways[1] },
  { guide: 'cultural-etiquette-and-photography-consent', pick: (g) => g.detailedSections[1]?.body },
  { guide: 'tourism-bureau-registration-and-safety', pick: (g) => g.detailedSections[0]?.body },
  { guide: 'cultural-etiquette-and-photography-consent', pick: (g) => g.detailedSections[0]?.body },
  { guide: 'highland-altitude-and-health-preparation', pick: (g) => g.safetyOrEtiquetteCallout },
  { guide: 'cultural-etiquette-and-photography-consent', pick: (g) => g.safetyOrEtiquetteCallout },
  { guide: 'overland-and-airport-transport-corridors', pick: (g) => g.safetyOrEtiquetteCallout },
]

export interface TravelPromise {
  text: LocalizedText
  guideTitle: LocalizedText
  topic: PracticalGuideTopic
}

export function getTravelPromises(): TravelPromise[] {
  return SOURCES.map(({ guide, pick }) => {
    const source = GOFA_PRACTICAL_GUIDES.find((g) => g.slug === guide)
    const text = source && pick(source)
    if (!source || !text) throw new Error(`Travel promise source missing: ${guide}`)
    return { text, guideTitle: source.title, topic: source.topic }
  })
}
