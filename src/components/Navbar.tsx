import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { LanguageSwitcher } from './LanguageSwitcher'
import type { AppLocale } from '@/i18n/routing'

export async function Navbar({ locale }: { locale: AppLocale }) {
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')

  const navItems = [
    { href: `/${locale}/destinations`, label: tNav('explore'), highlight: false },
    { href: `/${locale}/map`, label: tNav('map'), highlight: true },
    { href: `/${locale}/plan`, label: tNav('plan'), highlight: true },
    { href: `/${locale}/directory`, label: tNav('directory'), highlight: true },
    { href: `/${locale}/assistant`, label: tNav('assistant'), highlight: true },
    { href: `/${locale}/practical`, label: tNav('practical'), highlight: false },
    { href: `/${locale}/categories/nature`, label: tNav('categories'), highlight: false },
    { href: `/${locale}/stories`, label: tNav('stories'), highlight: false },
    { href: `/${locale}/events`, label: tNav('events'), highlight: false },
  ]

  return (
    <header className="relative top-0 [overflow-wrap:anywhere] [@media(min-width:360px)_and_(min-height:30rem)]:sticky z-40 border-b border-gofa-hair bg-gofa-paper/95 backdrop-blur">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-gofa-forest focus:px-4 focus:py-3 focus:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-gofa-forest"
      >
        {tNav('skip')}
      </a>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href={`/${locale}`} className="group flex flex-col">
          <span className="font-display text-2xl font-semibold tracking-tight text-gofa-forest transition-colors group-hover:text-gofa-emerald">
            {tBrand('name')}
          </span>
          <span className="text-xs text-gofa-slate">{tBrand('tagline')}</span>
        </Link>

        <nav
          aria-label={tNav('primary')}
          className="hidden items-center gap-4 text-sm font-medium text-gofa-slate lg:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.highlight
                  ? 'font-semibold text-gofa-forest transition-colors hover:text-gofa-emerald'
                  : 'transition-colors hover:text-gofa-forest'
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher currentLocale={locale} />
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Scrollable Sub-Navbar (320px–1023px responsive support) */}
      <nav
        aria-label={tNav('mobile')}
        className="flex items-center gap-4 overflow-x-auto border-t border-gofa-hair/70 bg-gofa-mist/60 px-6 text-xs font-medium text-gofa-ink lg:hidden"
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={
              item.highlight
                ? 'inline-flex min-h-11 shrink-0 items-center font-semibold text-gofa-forest underline decoration-gofa-emerald/60 underline-offset-4'
                : 'inline-flex min-h-11 shrink-0 items-center text-gofa-slate hover:text-gofa-forest'
            }
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
