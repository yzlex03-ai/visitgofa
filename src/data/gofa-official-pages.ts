import type { BilingualText } from '@/data/gofa-destinations'
import { PHOTO_CREDIT, PHOTO_CREDIT_PAGE } from '@/data/gofa-photos'

// The zone offices' own pages that VisitGofa links to. Only addresses that are
// confirmed belong here: the Tourism Department's page is the one every photo
// on the site is credited to. The Communication Affairs and Gofa TV pages wait
// until their addresses are confirmed with the office.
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
]
