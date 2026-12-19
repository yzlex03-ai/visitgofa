import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Map, Newspaper, Search } from 'lucide-react'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ClothStripe } from './ClothStripe'
import type { AppLocale } from '@/i18n/routing'

export async function Navbar({ locale }: { locale: AppLocale }) {
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')

  // Five sections, as decided in the redesign plan (D1).
  const mainItems = [
    { href: `/${locale}/destinations`, label: tNav('places') },
    { href: `/${locale}/things-to-do`, label: tNav('thingsToDo') },
    { href: `/${locale}/events`, label: tNav('events') },
    { href: `/${locale}/plan`, label: tNav('plan') },
    { href: `/${locale}/about`, label: tNav('about') },
  ]

  // Tools sit in a smaller row, as on the benchmark sites.
  const utilityItems = [
    { href: `/${locale}/news`, label: tNav('news'), Icon: Newspaper },
    { href: `/${locale}/search`, label: tNav('search'), Icon: Search },
    { href: `/${locale}/map`, label: tNav('map'), Icon: Map },
  ]

  return (
    <header className="relative top-0 [overflow-wrap:anywhere] [@media(min-width:360px)_and_(min-height:30rem)]:sticky z-40 border-b border-gofa-hair bg-gofa-paper/95 backdrop-blur">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-gofa-forest focus:px-4 focus:py-3 focus:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-gofa-forest"
      >
        {tNav('skip')}
      </a>
      <ClothStripe />

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href={`/${locale}`} className="group flex min-h-11 flex-col justify-center">
          <span className="font-display text-2xl font-semibold tracking-tight text-gofa-forest transition-colors group-hover:text-gofa-emerald">
            {tBrand('name')}
          </span>
          <span className="hidden text-xs text-gofa-slate sm:block">{tBrand('tagline')}</span>
        </Link>

        <nav aria-label={tNav('primary')} className="hidden lg:block">
          <ul className="flex items-center gap-6 text-[0.95rem] font-medium text-gofa-ink">
            {mainItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center border-b-2 border-transparent transition-colors hover:border-gofa-stripe hover:text-gofa-forest"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <nav aria-label={tNav('utility')} className="hidden sm:block">
            <ul className="flex items-center gap-1 text-sm text-gofa-slate">
              {utilityItems.map(({ href, label, Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center gap-1.5 px-2 transition-colors hover:text-gofa-forest"
                  >
                    <Icon aria-hidden="true" className="h-4 w-4" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <LanguageSwitcher currentLocale={locale} />
        </div>
      </div>

      {/* Small screens: the five sections, then the tools on phones. */}
      <nav
        aria-label={tNav('mobile')}
        className="flex items-center gap-4 overflow-x-auto border-t border-gofa-hair/70 bg-gofa-mist/60 px-4 text-sm font-medium text-gofa-ink lg:hidden"
      >
        {mainItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="inline-flex min-h-11 shrink-0 items-center hover:text-gofa-forest"
          >
            {item.label}
          </Link>
        ))}
        {utilityItems.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="inline-flex min-h-11 shrink-0 items-center border-l border-gofa-hair pl-4 text-gofa-slate hover:text-gofa-forest sm:hidden"
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
