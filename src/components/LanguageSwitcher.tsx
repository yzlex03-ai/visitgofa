'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { AppLocale } from '@/i18n/routing'

export function LanguageSwitcher({ currentLocale }: { currentLocale: AppLocale }) {
  const pathname = usePathname() || `/${currentLocale}`
  const targetLocale: AppLocale = currentLocale === 'en' ? 'am' : 'en'
  const nextPath = pathname.replace(/^\/(en|am)(?=\/|$)/, `/${targetLocale}`)

  return (
    <Link
      href={nextPath}
      onClick={event => {
        if (pathname === `/${currentLocale}/plan` && window.location.search) {
          event.preventDefault()
          window.location.assign(nextPath + window.location.search + '#planner')
        }
      }}
      lang="en"
      hrefLang={targetLocale}
      className="inline-flex min-h-11 items-center gap-2 border border-gofa-hair px-3 py-1.5 text-sm font-medium text-gofa-ink transition-colors hover:border-gofa-emerald hover:text-gofa-forest"
      aria-label={currentLocale === 'en' ? 'Switch to Amharic' : 'Switch to English'}
    >
      <span lang={targetLocale}>{currentLocale === 'en' ? 'አማርኛ' : 'English'}</span>
    </Link>
  )
}
