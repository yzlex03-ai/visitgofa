import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { GOFA_BUSINESSES } from '@/data/gofa-businesses'
import { BusinessDirectoryExplorer } from '@/components/BusinessDirectoryExplorer'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
  buildDirectoryItemListJsonLd,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tDir = await getTranslations({ locale, namespace: 'Directory' })
  return {
    title: `${tDir('heading')} | VisitGofa`,
    description: tDir('subheading'),
    alternates: buildCanonicalAlternates(typedLocale, '/directory'),
  }
}

export default async function DirectoryIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tDir = await getTranslations('Directory')

  const itemListJsonLd = buildDirectoryItemListJsonLd(
    GOFA_BUSINESSES,
    typedLocale,
  )
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('directory'), path: '/directory' },
  ])

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([itemListJsonLd, breadcrumbJsonLd].filter(Boolean)),
        }}
      />
      <div className="border-b border-gofa-hair pb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-gofa-terracotta">
          {tDir('kicker')}
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tDir('heading')}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-gofa-slate">
          {tDir('subheading')}
        </p>

        {/* Data Integrity & Sample-Record Transparency Banner (Master Prompt Section 5B/5D) */}
        <div
          role="note"
          className="mt-6 border border-gofa-hair bg-gofa-mist/80 p-4 text-xs leading-relaxed text-gofa-slate"
        >
          <p className="font-semibold text-gofa-forest">
            {tDir('sampleTransparencyTitle')}
          </p>
          <p className="mt-1">{tDir('sampleTransparencyBody')}</p>
        </div>
      </div>

      <div className="mt-10">
        <BusinessDirectoryExplorer
          locale={typedLocale}
          labels={{
            searchLabel: tDir('searchLabel'),
            searchPlaceholder: tDir('searchPlaceholder'),
            categoryFilterLabel: tDir('categoryFilterLabel'),
            allCategories: tDir('allCategories'),
            woredaFilterLabel: tDir('woredaFilterLabel'),
            allWoredas: tDir('allWoredas'),
            verificationFilterLabel: tDir('verificationFilterLabel'),
            allRecords: tDir('allRecords'),
            verifiedOnly: tDir('verifiedOnly'),
            clearFilters: tDir('clearFilters'),
            showingCount: tDir('showingCount'),
            noMatchesTitle: tDir('noMatchesTitle'),
            noMatchesBody: tDir('noMatchesBody'),
            badgeVerified: tDir('badgeVerified'),
            badgeSample: tDir('badgeSample'),
            badgePending: tDir('badgePending'),
            priceBandLabel: tDir('priceBandLabel'),
            priceBudget: tDir('priceBudget'),
            priceMidrange: tDir('priceMidrange'),
            pricePremium: tDir('pricePremium'),
            priceCustom: tDir('priceCustom'),
            languagesLabel: tDir('languagesLabel'),
            locationAreaLabel: tDir('locationAreaLabel'),
            relatedDestinationsHeading: tDir('relatedDestinationsHeading'),
            viewDetails: tDir('viewDetails'),
          }}
        />
      </div>

      {/* Accredited Guide & Wildlife Scout Bureau Booking-Request Callout (M9-C) */}
      <section className="mt-16 border border-gofa-hair bg-gofa-forest p-8 text-white">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-normal text-white">
              {tDir('guideBookingBannerHeading')}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-white/85">
              {tDir('guideBookingBannerBody')}
            </p>
          </div>
          <div>
            <Link
              href={`/${typedLocale}/practical#guide-booking-request`}
              className="inline-block bg-white px-5 py-3 text-xs font-semibold text-gofa-forest transition-colors hover:bg-gofa-mist"
            >
              {tDir('guideBookingBannerCta')} →
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
