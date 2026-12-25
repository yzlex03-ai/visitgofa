import type { BilingualText } from '@/data/gofa-destinations'
import { PHOTO_CREDIT, PHOTO_CREDIT_PAGE } from '@/data/gofa-photos'

// The zone offices' own pages that VisitGofa links to. Only confirmed addresses
// belong here: the Tourism Department's page is the one every photo on the site
// is credited to; the other four were confirmed by the site's owner, who is an
// admin of the zone's pages (Dec 25, 2026).
export interface OfficialPage {
  id: string
  name: BilingualText
  platform: 'Facebook' | 'YouTube'
  url: string
}

export const OFFICIAL_PAGES: OfficialPage[] = [
  {
    id: 'tourism-department-facebook',
    name: PHOTO_CREDIT,
    platform: 'Facebook',
    url: PHOTO_CREDIT_PAGE,
  },
  {
    id: 'communication-affairs-facebook',
    name: { en: 'Gofa Zone Communication Affairs', am: 'የጎፋ ዞን ኮሙኒኬሽን ጉዳዮች' },
    platform: 'Facebook',
    url: 'https://www.facebook.com/gofazonecommunicationaffairs',
  },
  {
    id: 'gofa-television-facebook',
    name: { en: 'Gofa Television', am: 'ጎፋ ቴሌቪዥን' },
    platform: 'Facebook',
    url: 'https://www.facebook.com/gofatelevision',
  },
  {
    id: 'gofa-tv-youtube',
    name: { en: 'Gofa TV', am: 'ጎፋ ቲቪ' },
    platform: 'YouTube',
    url: 'https://youtube.com/@gofatv',
  },
  {
    id: 'zone-administration-youtube',
    name: { en: 'Gofa Zone Administration', am: 'የጎፋ ዞን አስተዳደር' },
    platform: 'YouTube',
    url: 'https://youtube.com/@gofazoneadminstration',
  },
]
