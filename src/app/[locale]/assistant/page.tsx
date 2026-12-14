import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { GofaAiAssistant } from '@/components/GofaAiAssistant'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
  buildWebSiteJsonLd,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tAssistant = await getTranslations({ locale, namespace: 'Assistant' })
  return {
    title: `${tAssistant('heading')} | VisitGofa`,
    description: tAssistant('subheading'),
    alternates: buildCanonicalAlternates(typedLocale, '/assistant'),
  }
}

export default async function AiAssistantPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string | string[] }>
}) {
  const { locale } = await params
  const { q } = await searchParams
  const typedLocale = locale as AppLocale
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tAssistant = await getTranslations('Assistant')

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('assistant'), path: '/assistant' },
  ])
  const webSiteJsonLd = buildWebSiteJsonLd(typedLocale)

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, webSiteJsonLd]),
        }}
      />

      {/* Page Header */}
      <div className="border-b border-gofa-hair pb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-gofa-terracotta">
          {tAssistant('kicker')}
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tAssistant('heading')}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-gofa-slate">
          {tAssistant('subheading')}
        </p>

        {/* Source-Grounding & Anti-Hallucination Transparency Banner */}
        <div className="mt-6 border border-gofa-hair bg-gofa-mist/70 p-4 text-xs leading-relaxed text-gofa-ink">
          <strong className="font-semibold text-gofa-forest">
            {tAssistant('groundingBannerTitle')}:
          </strong>{' '}
          {tAssistant('groundingBannerBody')}
        </div>
      </div>

      <div className="mt-12">
        <GofaAiAssistant
          locale={typedLocale}
          initialQuery={typeof q === 'string' ? q.slice(0, 600) : ''}
          labels={{
            modeLabel: tAssistant('modeLabel'),
            tabAssistant: tAssistant('tabAssistant'),
            tabSearch: tAssistant('tabSearch'),
            starterPromptsHeading: tAssistant('starterPromptsHeading'),
            starterPromptsSub: tAssistant('starterPromptsSub'),
            tripContextHeading: tAssistant('tripContextHeading'),
            durationDaysLabel: tAssistant('durationDaysLabel'),
            partySizeLabel: tAssistant('partySizeLabel'),
            comfortTierLabel: tAssistant('comfortTierLabel'),
            tierBudget: tAssistant('tierBudget'),
            tierMidrange: tAssistant('tierMidrange'),
            tierPremium: tAssistant('tierPremium'),
            questionLabel: tAssistant('questionLabel'),
            questionPlaceholder: tAssistant('questionPlaceholder'),
            askButton: tAssistant('askButton'),
            askingButton: tAssistant('askingButton'),
            responseHeading: tAssistant('responseHeading'),
            citationsHeading: tAssistant('citationsHeading'),
            citationsSub: tAssistant('citationsSub'),
            openSourceLink: tAssistant('openSourceLink'),
            budgetCardHeading: tAssistant('budgetCardHeading'),
            perPersonLabel: tAssistant('perPersonLabel'),
            groupTotalLabel: tAssistant('groupTotalLabel'),
            accommodationLabel: tAssistant('accommodationLabel'),
            transportLabel: tAssistant('transportLabel'),
            foodLabel: tAssistant('foodLabel'),
            guideLabel: tAssistant('guideLabel'),
            disclosuresHeading: tAssistant('disclosuresHeading'),
            searchInputLabel: tAssistant('searchInputLabel'),
            searchInputPlaceholder: tAssistant('searchInputPlaceholder'),
            filterEntityTypeLabel: tAssistant('filterEntityTypeLabel'),
            typeAll: tAssistant('typeAll'),
            typeDestination: tAssistant('typeDestination'),
            typeItinerary: tAssistant('typeItinerary'),
            typeBusiness: tAssistant('typeBusiness'),
            typeTrail: tAssistant('typeTrail'),
            typeSeason: tAssistant('typeSeason'),
            typeGateway: tAssistant('typeGateway'),
            typeStory: tAssistant('typeStory'),
            typeEvent: tAssistant('typeEvent'),
            typePractical: tAssistant('typePractical'),
            searchResultsCount: tAssistant('searchResultsCount'),
            noSearchResults: tAssistant('noSearchResults'),
            badgeVerified: tAssistant('badgeVerified'),
            badgeEstimate: tAssistant('badgeEstimate'),
            badgeSample: tAssistant('badgeSample'),
          }}
        />
      </div>
    </main>
  )
}
