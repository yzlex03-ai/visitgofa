import { demoStorageEnabled, hostedDemoEnabled, readOnlyNotice, sampleNotice } from '@/lib/demo-storage'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { PracticalLogisticsExplorer } from '@/components/PracticalLogisticsExplorer'
import { GuideBookingRequestForm } from '@/components/GuideBookingRequestForm'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
  buildPracticalFaqJsonLd,
} from '@/lib/schema-org'
import {
  GOFA_PRACTICAL_FAQS,
  type PracticalGuideTopic,
} from '@/data/gofa-practical'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tPractical = await getTranslations({ locale, namespace: 'Practical' })
  return {
    title: `${tPractical('heading')} | VisitGofa`,
    description: tPractical('subheading'),
    alternates: buildCanonicalAlternates(typedLocale, '/practical'),
  }
}

export default async function PracticalVisitorHubPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ topic?: string }>
}) {
  const { locale } = await params
  const { topic } = await searchParams
  const typedLocale = locale as AppLocale
  const sampleOnly = hostedDemoEnabled()
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tPractical = await getTranslations('Practical')

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('practical'), path: '/practical' },
  ])
  const faqJsonLd = buildPracticalFaqJsonLd(GOFA_PRACTICAL_FAQS, typedLocale)

  const initialTopic = (topic || 'all') as PracticalGuideTopic | 'all'

  return (
    <main className="mx-auto max-w-7xl px-3 py-16 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Page Header */}
      <div className="border-b border-gofa-hair pb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-gofa-terracotta">
          {tPractical('kicker')}
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tPractical('heading')}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-gofa-slate">
          {tPractical('subheading')}
        </p>

        {/* Cultural Respect & Bureau Verification Banner */}
        <div className="mt-6 border border-gofa-hair bg-gofa-mist/70 p-4 text-xs leading-relaxed text-gofa-ink">
          <strong className="font-semibold text-gofa-forest">
            {tPractical('etiquetteBannerTitle')}:
          </strong>{' '}
          {tPractical('etiquetteBannerBody')}
        </div>
      </div>

      <div className="mt-12">
        <PracticalLogisticsExplorer
          locale={typedLocale}
          initialTopic={initialTopic}
          labels={{
            filterTopicLabel: tPractical('filterTopicLabel'),
            topicAll: tPractical('topicAll'),
            topicTransport: tPractical('topicTransport'),
            topicAltitude: tPractical('topicAltitude'),
            topicEtiquette: tPractical('topicEtiquette'),
            topicMoney: tPractical('topicMoney'),
            topicPacking: tPractical('topicPacking'),
            topicBureau: tPractical('topicBureau'),
            readTimeUnit: tPractical('readTimeUnit'),
            keyTakeawaysHeading: tPractical('keyTakeawaysHeading'),
            safetyEtiquetteCalloutLabel: tPractical(
              'safetyEtiquetteCalloutLabel',
            ),
            relatedDestinationsLabel: tPractical('relatedDestinationsLabel'),
            packingSectionHeading: tPractical('packingSectionHeading'),
            packingSectionSub: tPractical('packingSectionSub'),
            zoneAll: tPractical('zoneAll'),
            zoneHighland: tPractical('zoneHighland'),
            zoneSavanna: tPractical('zoneSavanna'),
            priorityEssential: tPractical('priorityEssential'),
            priorityRecommended: tPractical('priorityRecommended'),
            packedProgressLabel: tPractical('packedProgressLabel'),
            resetChecklistBtn: tPractical('resetChecklistBtn'),
            faqSectionHeading: tPractical('faqSectionHeading'),
            faqSectionSub: tPractical('faqSectionSub'),
            askAssistantAboutFaq: tPractical('askAssistantAboutFaq'),
          }}
        />
      </div>

      {/* Accredited Guide & Maze National Park Wildlife Scout Booking-Request Section (M9-C) */}
      <section
        id="guide-booking-request"
        className="mt-16 border-t border-gofa-hair pt-12"
      >
        {!demoStorageEnabled() ? (
          <p className="border border-gofa-hair bg-gofa-paper p-6 text-gofa-forest">{readOnlyNotice[typedLocale]}</p>
        ) : <GuideBookingRequestForm
          sampleOnly={sampleOnly}
          locale={typedLocale}
          labels={{
            guideFormHeading: sampleOnly ? (typedLocale === 'am' ? 'የአስጎብኚ ጥያቄ ይሞክሩ' : 'Try a guide request') : tPractical('guideFormHeading'),
            guideFormSub: sampleOnly ? sampleNotice[typedLocale] : tPractical('guideFormSub'),
            guideUnconfirmedBadge: tPractical('guideUnconfirmedBadge'),
            guideServiceTypeLabel: tPractical('guideServiceTypeLabel'),
            guideTargetRouteLabel: tPractical('guideTargetRouteLabel'),
            guideCustomCircuitOption: tPractical('guideCustomCircuitOption'),
            guideLanguagesLabel: tPractical('guideLanguagesLabel'),
            guideNameLabel: tPractical('guideNameLabel'),
            guideEmailLabel: tPractical('guideEmailLabel'),
            guidePhoneLabel: tPractical('guidePhoneLabel'),
            guideStartDateLabel: tPractical('guideStartDateLabel'),
            guideStartDatePlaceholder: tPractical('guideStartDatePlaceholder'),
            guideDurationDaysLabel: tPractical('guideDurationDaysLabel'),
            guidePartySizeLabel: tPractical('guidePartySizeLabel'),
            guideNotesLabel: tPractical('guideNotesLabel'),
            guideNotesPlaceholder: tPractical('guideNotesPlaceholder'),
            guideSubmitBtn: sampleOnly ? (typedLocale === 'am' ? 'የሙከራ ጥያቄ ይመዝግቡ' : 'Save demo request') : tPractical('guideSubmitBtn'),
            guideSubmittingBtn: tPractical('guideSubmittingBtn'),
            guideSuccessTitle: sampleOnly ? (typedLocale === 'am' ? 'የሙከራ ጥያቄው ተመዝግቧል። ቦታ አልተያዘም።' : 'Demo saved. No booking made.') : tPractical('guideSuccessTitle'),
            guideReferenceCodeLabel: tPractical('guideReferenceCodeLabel'),
            guideErrorGeneric: tPractical('guideErrorGeneric'),
            fieldErrorCheck: tPractical('fieldErrorCheck'),
          }}
        />}
      </section>
    </main>
  )
}
