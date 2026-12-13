import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import {
  GOFA_CATEGORIES,
  getCategoryBySlug,
  getDestinationsByCategory,
  tField,
} from '@/data/gofa-destinations'
import { DestinationCard } from '@/components/DestinationCard'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
} from '@/lib/schema-org'
import { routing, type AppLocale } from '@/i18n/routing'

export function generateStaticParams() {
  return routing.locales.flatMap(locale =>
    GOFA_CATEGORIES.map(({ slug }) => ({ locale, category: slug })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>
}): Promise<Metadata> {
  const { locale, category: categorySlug } = await params
  const typedLocale = locale as AppLocale
  const category = getCategoryBySlug(categorySlug)
  if (!category) {
    return { title: 'VisitGofa.com' }
  }
  return {
    title: `${tField(category.title, typedLocale)} | VisitGofa.com`,
    description: tField(category.description, typedLocale),
    alternates: buildCanonicalAlternates(
      typedLocale,
      `/categories/${category.slug}`,
    ),
  }
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>
}) {
  const { locale, category: categorySlug } = await params
  const typedLocale = locale as AppLocale
  const category = getCategoryBySlug(categorySlug)

  if (!category) {
    notFound()
  }

  const destinations = getDestinationsByCategory(category.slug)
  setRequestLocale(typedLocale)
  const tBrand = await getTranslations('Brand')
  const tCat = await getTranslations('Categories')

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tCat('allDestinations'), path: '/destinations' },
    {
      name: tField(category.title, typedLocale),
      path: `/categories/${category.slug}`,
    },
  ])

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="border-b border-gofa-hair pb-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-gofa-terracotta">
          {tField(category.highlightStat, typedLocale)}
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tField(category.title, typedLocale)}
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gofa-slate">
          {tField(category.description, typedLocale)}
        </p>

        {/* Category Switcher Bar */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          <Link
            href={`/${typedLocale}/destinations`}
            className="border border-gofa-hair bg-gofa-paper px-4 py-2 text-xs font-medium text-gofa-ink hover:border-gofa-emerald"
          >
            {tCat('allDestinations')}
          </Link>
          {GOFA_CATEGORIES.map((cat) => {
            const active = cat.slug === category.slug
            return (
              <Link
                key={cat.slug}
                href={`/${typedLocale}/categories/${cat.slug}`}
                className={
                  active
                    ? 'bg-gofa-forest px-4 py-2 text-xs font-semibold text-white'
                    : 'border border-gofa-hair bg-gofa-paper px-4 py-2 text-xs font-medium text-gofa-ink hover:border-gofa-emerald'
                }
              >
                {tField(cat.title, typedLocale)}
              </Link>
            )
          })}
        </div>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {destinations.map((dest) => (
          <DestinationCard
            key={dest.slug}
            destination={dest}
            locale={typedLocale}
          />
        ))}
      </div>
    </main>
  )
}
