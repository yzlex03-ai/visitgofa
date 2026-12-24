import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import {
  GOFA_CATEGORIES,
  getCategoryBySlug,
  getDestinationsByCategory,
  tField,
  type CategorySlug,
} from '@/data/gofa-destinations'
import { GOFA_TRAIL_CORRIDORS, TRAIL_CAUTION } from '@/data/gofa-trails'
import { DestinationCard } from '@/components/DestinationCard'
import { buildBreadcrumbJsonLd, buildCanonicalAlternates } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'ThingsToDo' })
  return {
    title: `${t('heading')} | VisitGofa`,
    description: t('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/things-to-do'),
  }
}

export default async function ThingsToDoPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ interest?: string }>
}) {
  const { locale } = await params
  const { interest } = await searchParams
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const t = await getTranslations('ThingsToDo')
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')

  // Unknown values fall back to everything rather than an empty page.
  const active = interest ? getCategoryBySlug(interest) : undefined
  const places = getDestinationsByCategory(active?.slug)

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('thingsToDo'), path: '/things-to-do' },
  ])

  const chip = (slug: CategorySlug | undefined, label: string) => {
    const selected = active?.slug === slug
    return (
      <li key={slug ?? 'all'}>
        <Link
          href={slug ? `/${typedLocale}/things-to-do?interest=${slug}` : `/${typedLocale}/things-to-do`}
          aria-current={selected ? 'page' : undefined}
          className={
            selected
              ? 'inline-flex min-h-11 items-center bg-gofa-forest px-4 text-sm font-semibold text-white'
              : 'inline-flex min-h-11 items-center border border-gofa-hair bg-gofa-paper px-4 text-sm font-medium text-gofa-ink hover:border-gofa-emerald'
          }
        >
          {label}
        </Link>
      </li>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <header className="border-b border-gofa-hair pb-10">
        <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{t('heading')}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gofa-slate">{t('intro')}</p>
        <nav aria-label={t('filterLabel')} className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {chip(undefined, t('all'))}
            {GOFA_CATEGORIES.map((cat) => chip(cat.slug, tField(cat.title, typedLocale)))}
          </ul>
        </nav>
        {active && (
          <p className="mt-6 max-w-3xl border-l-4 border-gofa-stripe pl-4 text-gofa-ink">
            {tField(active.description, typedLocale)}
          </p>
        )}
      </header>

      <section aria-label={active ? tField(active.title, typedLocale) : t('all')} className="py-12">
        {places.length ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {places.map((dest, index) => (
              <DestinationCard
                key={dest.slug}
                destination={dest}
                locale={typedLocale}
                headingLevel={2}
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <p className="text-gofa-slate">{t('noResults')}</p>
        )}
      </section>

      <section aria-labelledby="routes-heading" className="grid gap-10 border-t border-gofa-hair py-12 lg:grid-cols-3">
        <div>
          <h2 id="routes-heading" className="font-display text-3xl font-normal text-gofa-ink">
            {t('routesHeading')}
          </h2>
          <p className="mt-3 text-gofa-slate">{t('routesSub')}</p>
          <p className="mt-3 text-sm font-semibold text-gofa-terracotta">{tField(TRAIL_CAUTION, typedLocale)}</p>
        </div>
        <ul className="divide-y divide-gofa-hair border-y border-gofa-hair lg:col-span-2">
          {GOFA_TRAIL_CORRIDORS.map((trail) => (
            <li key={trail.slug} className="flex flex-col gap-2 py-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="font-semibold text-gofa-ink">{tField(trail.name, typedLocale)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gofa-slate">{tField(trail.summary, typedLocale)}</p>
              </div>
              <Link
                href={`/${typedLocale}/map#${trail.slug}`}
                className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
              >
                {t('mapCta')}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4 bg-gofa-mist p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="font-display text-2xl text-gofa-ink">{t('eventsHeading')}</h2>
          <p className="mt-1 text-gofa-slate">{t('eventsBody')}</p>
        </div>
        <Link
          href={`/${typedLocale}/events`}
          className="inline-flex min-h-11 shrink-0 items-center bg-gofa-forest px-5 font-semibold text-white hover:bg-gofa-emerald"
        >
          {t('eventsCta')}
        </Link>
      </section>
    </main>
  )
}
