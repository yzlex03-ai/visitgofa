import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { ClothStripe } from './ClothStripe'
import type { AppLocale } from '@/i18n/routing'
import { tField } from '@/data/gofa-destinations'
import { OFFICIAL_PAGES } from '@/data/gofa-official-pages'

export async function Footer({ locale }: { locale: AppLocale }) {
  const tBrand = await getTranslations('Brand')
  const tFooter = await getTranslations('Footer')
  const tNav = await getTranslations('Nav')

  const columns = [
    {
      title: tFooter('exploreTitle'),
      links: [
        { href: `/${locale}/destinations`, label: tNav('places') },
        { href: `/${locale}/areas`, label: tFooter('areasLink') },
        { href: `/${locale}/things-to-do`, label: tNav('thingsToDo') },
        { href: `/${locale}/events`, label: tNav('events') },
        { href: `/${locale}/stories`, label: tNav('stories') },
        { href: `/${locale}/gallery`, label: tFooter('galleryLink') },
        { href: `/${locale}/culture`, label: tFooter('cultureLink') },
        { href: `/${locale}/map`, label: tNav('map') },
      ],
    },
    {
      title: tFooter('planTitle'),
      links: [
        { href: `/${locale}/plan`, label: tNav('plan') },
        { href: `/${locale}/plan/builder`, label: tFooter('plannerLink') },
        { href: `/${locale}/plan/when-to-go`, label: tFooter('monthsLink') },
        { href: `/${locale}/plan/travel-with-care`, label: tFooter('promiseLink') },
        { href: `/${locale}/plan/saved`, label: tFooter('savedLink') },
        { href: `/${locale}/plan#travel-tips`, label: tFooter('practicalLink') },
        { href: `/${locale}/search`, label: tFooter('assistantLink') },
      ],
    },
    {
      title: tFooter('aboutTitle'),
      links: [
        { href: `/${locale}/about`, label: tNav('about') },
        { href: `/${locale}/news`, label: tFooter('newsLink') },
        { href: `/${locale}/about#sources`, label: tFooter('sourcesLink') },
        { href: `/${locale}/contact`, label: tFooter('contactLink') },
      ],
    },
  ]

  return (
    <footer className="mt-auto bg-gofa-mist text-gofa-ink">
      <ClothStripe />
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="font-display text-2xl font-semibold text-gofa-forest">{tBrand('name')}</p>
          <p className="mt-1 text-xs font-medium text-gofa-terracotta">{tBrand('region')}</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-gofa-slate">{tFooter('about')}</p>
          <p className="mt-6 text-sm font-semibold text-gofa-forest">{tFooter('hubTitle')}</p>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-gofa-slate">{tFooter('hubBody')}</p>
          <p className="mt-6 text-sm font-semibold text-gofa-forest">{tFooter('followTitle')}</p>
          <ul className="mt-1 space-y-1 text-sm text-gofa-slate">
            {OFFICIAL_PAGES.map((page) => (
              <li key={page.id}>
                <a
                  href={page.url}
                  rel="noopener"
                  data-official-page={page.id}
                  className="inline-flex min-h-9 items-center underline underline-offset-4 transition-colors hover:text-gofa-forest"
                >
                  {tFooter('followPage', { name: tField(page.name, locale), platform: page.platform })}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {columns.map((column) => (
          <div key={column.title} className="md:col-span-2 lg:col-span-2">
            <p className="text-sm font-semibold text-gofa-forest">{column.title}</p>
            <ul className="mt-3 space-y-1 text-sm text-gofa-slate">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-9 items-center transition-colors hover:text-gofa-forest"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-gofa-hair">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-5 text-xs text-gofa-slate sm:flex-row sm:justify-between">
          <span>{tFooter('copyright')}</span>
          <span>{tFooter('photoCredits')}</span>
        </div>
      </div>
    </footer>
  )
}
