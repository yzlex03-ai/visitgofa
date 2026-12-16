import { demoStorageEnabled, hostedDemoEnabled, readOnlyNotice, sampleNotice } from '@/lib/demo-storage'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import {
  BUSINESS_CATEGORIES,
  GOFA_BUSINESSES,
  getBusinessBySlug,
  isPublicBusiness,
  type PriceBand,
} from '@/data/gofa-businesses'
import {
  getDestinationBySlug,
  tField,
} from '@/data/gofa-destinations'
import { DestinationCard } from '@/components/DestinationCard'
import { BusinessInquiryForm } from '@/components/BusinessInquiryForm'
import {
  buildBreadcrumbJsonLd,
  buildBusinessJsonLd,
  buildCanonicalAlternates,
} from '@/lib/schema-org'
import { buildVerifiedContactChannelLinks } from '@/lib/business-inquiries'
import { routing, type AppLocale } from '@/i18n/routing'

const LANGUAGE_LABELS: Record<'am' | 'en' | 'gof' | 'om', { en: string; am: string }> = {
  am: { en: 'Amharic (አማርኛ)', am: 'አማርኛ' },
  en: { en: 'English', am: 'እንግሊዝኛ' },
  gof: { en: 'Gofatho (ጎፋቶ)', am: 'ጎፋቶ' },
  om: { en: 'Afaan Oromoo', am: 'አፋን ኦሮሞ' },
}

export function generateStaticParams() {
  return routing.locales.flatMap(locale =>
    GOFA_BUSINESSES.map(({ slug }) => ({ locale, slug })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const typedLocale = locale as AppLocale
  const business = getBusinessBySlug(slug)
  if (!business) {
    return { title: 'VisitGofa' }
  }
  const tDir = await getTranslations({ locale, namespace: 'Directory' })
  const verified = isPublicBusiness(business)
  return {
    title: `${verified ? '' : tDir('badgeSample') + ' · '}${tField(business.name, typedLocale)} | VisitGofa`,
    description: verified ? tField(business.tagline, typedLocale) : tDir('sampleTransparencyBody'),
    ...(verified
      ? { alternates: buildCanonicalAlternates(typedLocale, `/directory/${business.slug}`) }
      : { robots: { index: false, follow: false } }),
  }
}

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const typedLocale = locale as AppLocale
  const sampleOnly = hostedDemoEnabled()
  const business = getBusinessBySlug(slug)

  if (!business) {
    notFound()
  }

  setRequestLocale(typedLocale)
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tDir = await getTranslations('Directory')
  const categoryMeta = BUSINESS_CATEGORIES.find(
    (c) => c.slug === business.businessType,
  )
  const channels = buildVerifiedContactChannelLinks(business)
  const jsonLd = buildBusinessJsonLd(business, typedLocale)
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('directory'), path: '/directory' },
    {
      name: tField(business.name, typedLocale),
      path: `/directory/${business.slug}`,
    },
  ])
  const relatedDestinations = business.relatedDestinationSlugs
    .map((s) => getDestinationBySlug(s))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))

  const primaryPlaceSlug = relatedDestinations[0]?.slug

  const priceBandText = (band: PriceBand): string => {
    switch (band) {
      case 'budget':
        return tDir('priceBudget')
      case 'midrange':
        return tDir('priceMidrange')
      case 'premium':
        return tDir('pricePremium')
      case 'custom_quote':
        return tDir('priceCustom')
    }
  }

  return (
    <main className="[overflow-wrap:anywhere]">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([jsonLd, breadcrumbJsonLd]),
          }}
        />
      )}

      {/* Hero Header */}
      <section className="border-b border-gofa-hair bg-gofa-forest text-white">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-16 md:py-20">
          <Link
            href={`/${typedLocale}/directory`}
            className="inline-block text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white"
          >
            ← {tDir('backToDirectory')}
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
            {categoryMeta && (
              <span className="bg-black/35 px-3 py-1 font-medium text-white">
                {tField(categoryMeta.label, typedLocale)}
              </span>
            )}
            <span className="bg-black/35 px-3 py-1 text-white/90">
              {tField(business.town, typedLocale)} ·{' '}
              {tField(business.woreda, typedLocale)}
            </span>
            {channels.isVerifiedBusiness ? (
              <span className="bg-emerald-800 px-3 py-1 font-semibold text-emerald-100">
                ✓ {tDir('badgeVerified')}
              </span>
            ) : (
              <span className="bg-amber-900/90 px-3 py-1 font-semibold text-amber-100">
                {tDir('badgeSample')} · {tDir('badgePending')}
              </span>
            )}
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-4xl font-normal leading-tight sm:text-5xl">
            {tField(business.name, typedLocale)}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/90">
            {tField(business.tagline, typedLocale)}
          </p>
        </div>
      </section>

      {/* Telemetry & Attributes Strip */}
      <section className="border-b border-gofa-hair bg-gofa-mist">
        <div className="mx-auto grid max-w-7xl gap-6 px-3 sm:px-6 py-7 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <p className="text-xs text-gofa-slate">{tDir('priceBandLabel')}</p>
            <p className="mt-1 text-sm font-semibold text-gofa-ink">
              {priceBandText(business.priceBand)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gofa-slate">{tDir('languagesLabel')}</p>
            <p className="mt-1 text-sm font-semibold text-gofa-ink">
              {business.languagesSpoken
                .map((code) => tField(LANGUAGE_LABELS[code], typedLocale))
                .join(' · ')}
            </p>
          </div>
          <div>
            <p className="text-xs text-gofa-slate">{tDir('locationAreaLabel')}</p>
            <p className="mt-1 text-sm font-semibold text-gofa-ink">
              {tField(business.addressLabel, typedLocale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gofa-slate">{tDir('coordinatesLabel')}</p>
            <p className="mt-1 font-mono text-sm font-semibold text-gofa-ink">
              {business.coordinates.lat.toFixed(4)}°N,{' '}
              {business.coordinates.lng.toFixed(4)}°E
            </p>
          </div>
        </div>
      </section>

      {/* Main Details + Structured Inquiry Form */}
      <section className="mx-auto grid max-w-7xl gap-12 px-3 sm:px-6 py-16 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <div>
            <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {tDir('aboutHeading')}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gofa-slate">
              {tField(business.description, typedLocale)}
            </p>
          </div>

          <div className="border-t border-gofa-hair pt-8">
            <h3 className="font-display text-2xl font-normal text-gofa-ink">
              {tDir('servicesHeading')}
            </h3>
            <ul className="mt-4 space-y-3">
              {business.servicesOffered.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-base text-gofa-slate"
                >
                  <span className="mt-1.5 h-2 w-2 shrink-0 bg-gofa-emerald" />
                  <span>{tField(item, typedLocale)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Map & Verification Context Card */}
          <div className="border border-gofa-hair bg-gofa-mist/60 p-6">
            <h3 className="font-display text-xl font-normal text-gofa-forest">
              {tDir('sampleTransparencyTitle')}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-gofa-slate">
              {channels.disclaimer[typedLocale]}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href={
                  primaryPlaceSlug
                    ? `/${typedLocale}/map?place=${primaryPlaceSlug}`
                    : `/${typedLocale}/map`
                }
                className="inline-block border border-gofa-forest bg-gofa-paper px-3.5 py-2 text-xs font-semibold text-gofa-forest transition-colors hover:bg-gofa-forest hover:text-white"
              >
                {tDir('viewOnMap')} →
              </Link>
            </div>
          </div>
        </div>

        {/* Structured Inquiry Sidebar */}
        <aside className="lg:col-span-5">
          {!demoStorageEnabled() ? (
            <p className="border border-gofa-hair bg-gofa-paper p-6 text-gofa-forest">{readOnlyNotice[typedLocale]}</p>
          ) : <BusinessInquiryForm
            sampleOnly={sampleOnly}
            businessSlug={business.slug}
            locale={typedLocale}
            isVerifiedBusiness={channels.isVerifiedBusiness}
            labels={{
              formHeading: sampleOnly ? (typedLocale === 'am' ? 'የአገልግሎት ጥያቄ ይሞክሩ' : 'Try a business inquiry') : tDir('formHeading'),
              formSubheading: sampleOnly ? sampleNotice[typedLocale] : tDir('formSubheading'),
              yourNameLabel: tDir('yourNameLabel'),
              yourNamePlaceholder: tDir('yourNamePlaceholder'),
              yourEmailLabel: tDir('yourEmailLabel'),
              yourEmailPlaceholder: tDir('yourEmailPlaceholder'),
              yourPhoneLabel: tDir('yourPhoneLabel'),
              yourPhonePlaceholder: tDir('yourPhonePlaceholder'),
              travelDateLabel: tDir('travelDateLabel'),
              travelDatePlaceholder: tDir('travelDatePlaceholder'),
              partySizeLabel: tDir('partySizeLabel'),
              preferredChannelLabel: tDir('preferredChannelLabel'),
              channelStructured: tDir('channelStructured'),
              channelWhatsapp: tDir('channelWhatsapp'),
              channelTelegram: tDir('channelTelegram'),
              channelEmail: tDir('channelEmail'),
              channelWebsite: tDir('channelWebsite'),
              messageLabel: tDir('messageLabel'),
              messagePlaceholder: tDir('messagePlaceholder'),
              submitButton: sampleOnly ? (typedLocale === 'am' ? 'የሙከራ ጥያቄ ይመዝግቡ' : 'Save demo inquiry') : tDir('submitButton'),
              submittingButton: tDir('submittingButton'),
              successTitle: sampleOnly ? (typedLocale === 'am' ? 'የሙከራ ጥያቄው ተመዝግቧል። መልዕክት አልተላከም።' : 'Demo saved. No message sent.') : tDir('successTitle'),
              referenceCodeLabel: tDir('referenceCodeLabel'),
              openWhatsapp: tDir('openWhatsapp'),
              openTelegram: tDir('openTelegram'),
              openEmail: tDir('openEmail'),
              openWebsite: tDir('openWebsite'),
              directChannelsDisabledNote: tDir('directChannelsDisabledNote'),
              errorGeneric: tDir('errorGeneric'),
              fieldErrorCheck: tDir('fieldErrorCheck'),
            }}
          />}
        </aside>
      </section>

      {/* Related Destinations Section */}
      {relatedDestinations.length > 0 && (
        <section className="border-t border-gofa-hair bg-gofa-mist/50 py-16">
          <div className="mx-auto max-w-7xl px-3 sm:px-6">
            <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {tDir('relatedDestinationsHeading')}
            </h2>
            <p className="mt-2 text-sm text-gofa-slate">
              {tDir('relatedDestinationsSub')}
            </p>
            <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {relatedDestinations.map((dest) => (
                <DestinationCard
                  key={dest.slug}
                  destination={dest}
                  locale={typedLocale}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
