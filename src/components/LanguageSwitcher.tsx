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
        const { search, hash } = window.location
        const planner = pathname === `/${currentLocale}/plan/builder`
        const guidePage = planner || pathname === `/${currentLocale}/map` ||
          pathname === `/${currentLocale}/plan`
        // Read the fragment on activation. In-page links can change it
        // without rerendering this header. Preserve only existing sections.
        const section = guidePage && hash && document.getElementById(hash.slice(1))
        if (section || (planner && search)) {
          event.preventDefault()
          window.location.assign(nextPath + (planner ? search : '') + (section ? hash : '#planner'))
        }
      }}
      lang="en"
      hrefLang={targetLocale}
      className="inline-flex min-h-11 items-center gap-2 border border-gofa-hair px-3 py-1.5 text-sm font-medium text-gofa-ink transition-colors hover:border-gofa-emerald hover:text-gofa-forest"
      aria-label={currentLocale === 'en' ? 'Switch to Amharic' : 'Switch to English'}
    >
      {/* On English pages this is the only Amharic text. The phone's own
          Ethiopic font draws it, so English pages skip about 150 KB of
          Noto Sans Ethiopic. */}
      <span lang={targetLocale} className={currentLocale === 'en' ? '[font-family:system-ui,sans-serif]' : undefined}>
        {currentLocale === 'en' ? 'አማርኛ' : 'English'}
      </span>
    </Link>
  )
}
