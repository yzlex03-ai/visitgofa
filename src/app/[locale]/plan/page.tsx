import { demoStorageEnabled, hostedDemoEnabled, readOnlyNotice, sampleNotice } from '@/lib/demo-storage'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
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
import { GOFA_CURATED_ITINERARIES } from '@/data/gofa-itineraries'
import { tField } from '@/data/gofa-destinations'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tHub = await getTranslations({ locale, namespace: 'PlanHub' })
  return {
    title: `${tHub('heading')} | VisitGofa`,
    description: tHub('intro'),
    alternates: buildCanonicalAlternates(typedLocale, '/plan'),
  }
}

export default async function PlanYourTripPage({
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
  const tHub = await getTranslations('PlanHub')

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('plan'), path: '/plan' },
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

      <header className="border-b border-gofa-hair pb-10">
        <p className="text-sm font-semibold text-gofa-terracotta">{tHub('kicker')}</p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tHub('heading')}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-gofa-slate">{tHub('intro')}</p>
        <nav aria-label={tHub('kicker')} className="mt-6">
          <ul className="flex flex-wrap gap-2 text-sm">
            {[
              { href: '#itineraries', label: tHub('jumpItineraries') },
              { href: `/${typedLocale}/plan/builder`, label: tHub('jumpPlanner') },
              { href: '#travel-tips', label: tHub('jumpTips') },
              { href: '#guide-booking-request', label: tHub('jumpGuide') },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center border border-gofa-hair bg-gofa-paper px-4 font-medium text-gofa-forest transition-colors hover:border-gofa-emerald"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section id="itineraries" aria-labelledby="itineraries-heading" className="scroll-mt-32 py-14">
        <h2 id="itineraries-heading" className="font-display text-3xl font-normal text-gofa-ink">
          {tHub('itinerariesHeading')}
        </h2>
        <p className="mt-2 max-w-2xl text-gofa-slate">{tHub('itinerariesSub')}</p>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {GOFA_CURATED_ITINERARIES.map((it) => (
            <li key={it.slug} className="flex flex-col border-t-4 border-gofa-emerald bg-gofa-mist/50 p-6">
              <p className="text-sm font-semibold text-gofa-terracotta">
                {it.durationDays} {tHub('daysUnit')}
              </p>
              <h3 className="mt-1 font-display text-xl text-gofa-ink">{tField(it.title, typedLocale)}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-gofa-slate">{tField(it.summary, typedLocale)}</p>
              <Link
                href={`/${typedLocale}/plan/${it.slug}`}
                className="mt-5 inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe decoration-2 underline-offset-4 hover:text-gofa-emerald"
              >
                {tHub('viewItinerary')}
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-col gap-4 bg-gofa-forest p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h3 className="font-display text-2xl">{tHub('plannerHeading')}</h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90">{tHub('plannerBody')}</p>
          </div>
          <Link
            href={`/${typedLocale}/plan/builder`}
            className="inline-flex min-h-11 shrink-0 items-center bg-gofa-paper px-5 font-semibold text-gofa-forest transition-colors hover:bg-gofa-mist"
          >
            {tHub('openPlanner')}
          </Link>
        </div>
      </section>

      <section id="travel-tips" aria-labelledby="travel-tips-heading" className="scroll-mt-32 border-t border-gofa-hair pt-14">
        <h2 id="travel-tips-heading" className="font-display text-3xl font-normal text-gofa-ink">
          {tPractical('heading')}
        </h2>
        <p className="mt-2 max-w-3xl text-gofa-slate">{tPractical('subheading')}</p>
        <div className="mt-6 border-l-4 border-gofa-stripe bg-gofa-mist/70 p-4 text-sm leading-relaxed text-gofa-ink">
          <strong className="font-semibold text-gofa-forest">{tPractical('etiquetteBannerTitle')}:</strong>{' '}
          {tPractical('etiquetteBannerBody')}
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
      </section>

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
