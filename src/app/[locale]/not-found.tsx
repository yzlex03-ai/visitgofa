import { getLocale } from 'next-intl/server'
import { NotFoundContent } from '@/components/NotFoundContent'
import type { AppLocale } from '@/i18n/routing'

// Shown when a page inside a language calls notFound() while rendering. Next.js
// 15 sends such a 404 as a bare error shell and draws this page in the browser.
// Unknown addresses and unknown place, trip, story and business pages instead
// get app/global-not-found.tsx, which the server renders in full.
export default async function NotFound() {
  return <NotFoundContent locale={(await getLocale()) as AppLocale} />
}
