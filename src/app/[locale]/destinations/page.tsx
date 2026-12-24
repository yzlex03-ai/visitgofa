import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import {
  GOFA_CATEGORIES,
  GOFA_DESTINATIONS,
  tField,
} from '@/data/gofa-destinations'
import { DestinationCard } from '@/components/DestinationCard'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tCat = await getTranslations({ locale, namespace: 'Categories' })
  const tHome = await getTranslations({ locale, namespace: 'Home' })
  return {
    title: `${tCat('allDestinations')} | VisitGofa`,
    description: tHome('featuredSub'),
    alternates: buildCanonicalAlternates(typedLocale, '/destinations'),
  }
}

export default async function DestinationsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tBrand = await getTranslations('Brand')
  const tHome = await getTranslations('Home')
  const tAreas = await getTranslations('Areas')
  const tCat = await getTranslations('Categories')

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tCat('allDestinations'), path: '/destinations' },
  ])

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="border-b border-gofa-hair pb-10">
        <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tCat('allDestinations')}
        </h1>
        <p className="mt-4 max-w-2xl text-base text-gofa-slate">
          {tHome('featuredSub')}
        </p>
        <Link
          href={`/${typedLocale}/areas`}
          className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
        >
          {tAreas('placesLink')}
        </Link>

        {/* Category Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          <Link
            href={`/${typedLocale}/destinations`}
            className="bg-gofa-forest px-4 py-2 text-xs font-semibold text-white"
          >
            {tCat('allDestinations')} ({GOFA_DESTINATIONS.length})
          </Link>
          {GOFA_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/${typedLocale}/things-to-do?interest=${cat.slug}`}
              className="border border-gofa-hair bg-gofa-paper px-4 py-2 text-xs font-medium text-gofa-ink transition-colors hover:border-gofa-emerald"
            >
              {tField(cat.title, typedLocale)}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {GOFA_DESTINATIONS.map((dest, index) => (
          <DestinationCard
            key={dest.slug}
            destination={dest}
            locale={typedLocale}
            headingLevel={2}
            priority={index === 0}
          />
        ))}
      </div>
    </main>
  )
}
