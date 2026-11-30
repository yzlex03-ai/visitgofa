import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import {
  GOFA_CATEGORIES,
  GOFA_DESTINATIONS,
  tField,
} from '@/data/gofa-destinations'
import { GOFA_ASSISTANT_STARTER_PROMPTS } from '@/lib/rag'
import { DestinationCard } from '@/components/DestinationCard'
import {
  buildCanonicalAlternates,
  buildTourismOrganizationJsonLd,
  buildWebSiteSearchActionJsonLd,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tBrand = await getTranslations({ locale, namespace: 'Brand' })
  const tHome = await getTranslations({ locale, namespace: 'Home' })
  return {
    title: `${tBrand('name')} — ${tBrand('tagline')} | VisitGofa.com`,
    description: tHome('subheadline'),
    alternates: buildCanonicalAlternates(typedLocale, ''),
  }
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tHome = await getTranslations('Home')
  const tCat = await getTranslations('Categories')
  const orgJsonLd = buildTourismOrganizationJsonLd(typedLocale)
  const webSiteJsonLd = buildWebSiteSearchActionJsonLd(typedLocale)

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([orgJsonLd, webSiteJsonLd]),
        }}
      />
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-gofa-hair bg-gofa-forest text-white">
        <div
          className="mx-auto max-w-7xl px-6 py-20 md:py-28"
          style={{
            background:
              'radial-gradient(circle at 80% 20%, rgba(180, 83, 9, 0.28), transparent 55%)',
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
            {tHome('kicker')}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-normal leading-tight tracking-tight text-white sm:text-6xl">
            {tHome('headline')}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
            {tHome('subheadline')}
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href={`/${typedLocale}/destinations`}
              className="bg-white px-6 py-3.5 text-sm font-semibold text-gofa-forest transition-colors hover:bg-gofa-mist"
            >
              {tHome('ctaExplore')}
            </Link>
            <Link
              href={`/${typedLocale}/assistant`}
              className="border border-amber-300/70 bg-amber-950/30 px-6 py-3.5 text-sm font-semibold text-amber-100 transition-colors hover:bg-amber-900/50"
            >
              {tHome('aiCalloutCta')} →
            </Link>
            <Link
              href={`/${typedLocale}/practical`}
              className="border border-white/50 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              {tHome('practicalCalloutCta')}
            </Link>
          </div>
        </div>
      </section>

      {/* Key Regional Metrics */}
      <section className="border-b border-gofa-hair bg-gofa-mist">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 sm:grid-cols-3">
          <div className="border-l-2 border-gofa-emerald pl-5">
            <p className="font-display text-3xl font-semibold text-gofa-forest">
              {tHome('stat1Value')}
            </p>
            <p className="mt-1 text-sm text-gofa-slate">{tHome('stat1Label')}</p>
          </div>
          <div className="border-l-2 border-gofa-terracotta pl-5">
            <p className="font-display text-3xl font-semibold text-gofa-ochre">
              {tHome('stat2Value')}
            </p>
            <p className="mt-1 text-sm text-gofa-slate">{tHome('stat2Label')}</p>
          </div>
          <div className="border-l-2 border-gofa-emerald pl-5">
            <p className="font-display text-3xl font-semibold text-gofa-forest">
              {tHome('stat3Value')}
            </p>
            <p className="mt-1 text-sm text-gofa-slate">{tHome('stat3Label')}</p>
          </div>
        </div>
      </section>

      {/* Experience Categories */}
      <section id="experience-categories" className="mx-auto max-w-7xl px-6 py-20">
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl font-normal text-gofa-ink sm:text-4xl">
            {tHome('categoriesHeading')}
          </h2>
          <p className="mt-3 text-base text-gofa-slate">
            {tHome('categoriesSub')}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {GOFA_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/${typedLocale}/categories/${cat.slug}`}
              className="group flex flex-col justify-between border border-gofa-hair bg-gofa-paper p-6 transition-colors hover:border-gofa-emerald hover:bg-gofa-mist/50"
            >
              <div>
                <p className="text-xs font-semibold text-gofa-terracotta">
                  {tField(cat.highlightStat, typedLocale)}
                </p>
                <h3 className="mt-2 font-display text-xl font-normal text-gofa-ink group-hover:text-gofa-forest">
                  {tField(cat.title, typedLocale)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-gofa-slate">
                  {tField(cat.subtitle, typedLocale)}
                </p>
              </div>
              <span className="mt-6 inline-block text-xs font-semibold text-gofa-forest group-hover:underline">
                {tCat('viewCategory')} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Signature Featured Destinations */}
      <section className="border-t border-gofa-hair bg-gofa-mist/60 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-normal text-gofa-ink sm:text-4xl">
                {tHome('featuredHeading')}
              </h2>
              <p className="mt-3 text-base text-gofa-slate">
                {tHome('featuredSub')}
              </p>
            </div>
            <Link
              href={`/${typedLocale}/destinations`}
              className="text-sm font-semibold text-gofa-forest underline underline-offset-4"
            >
              {tHome('ctaExplore')} →
            </Link>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {GOFA_DESTINATIONS.map((dest) => (
              <DestinationCard
                key={dest.slug}
                destination={dest}
                locale={typedLocale}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Grounded Bilingual AI Travel Assistant & 43-Source Discovery Callout */}
      <section className="border-t border-gofa-hair bg-gofa-forest py-16 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              {tHome('aiCalloutKicker')}
            </p>
            <h2 className="mt-2 font-display text-3xl font-normal leading-snug text-white sm:text-4xl">
              {tHome('aiCalloutHeading')}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/85">
              {tHome('aiCalloutBody')}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/${typedLocale}/assistant`}
                className="inline-block bg-white px-5 py-3 text-xs font-semibold text-gofa-forest transition-colors hover:bg-gofa-mist"
              >
                {tHome('aiCalloutCta')} →
              </Link>
              <Link
                href={`/${typedLocale}/practical`}
                className="inline-block border border-white/40 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                {tHome('practicalCalloutCta')} →
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 lg:col-span-6">
            {GOFA_ASSISTANT_STARTER_PROMPTS.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                href={`/${typedLocale}/assistant?q=${encodeURIComponent(p.prompt[typedLocale])}`}
                className="block border border-white/20 bg-white/5 px-4 py-3 text-xs leading-relaxed text-white/90 transition-colors hover:border-amber-300 hover:bg-white/10"
              >
                “{p.prompt[typedLocale]}” →
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Practical Visitor Logistics, Cultural Etiquette & Dual-Zone Packing Callout (Milestone 8) */}
      <section className="border-t border-gofa-hair bg-gofa-mist/50 py-16">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 md:flex-row md:items-center">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-gofa-terracotta">
              {tHome('practicalCalloutKicker')}
            </p>
            <h2 className="mt-2 font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {tHome('practicalCalloutHeading')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gofa-slate">
              {tHome('practicalCalloutBody')}
            </p>
          </div>
          <div>
            <Link
              href={`/${typedLocale}/practical`}
              className="inline-block bg-gofa-emerald px-6 py-3.5 text-xs font-semibold text-white transition-colors hover:bg-gofa-forest"
            >
              {tHome('practicalCalloutCta')} →
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial Narrative Callout */}
      <section className="border-t border-gofa-hair bg-gofa-paper py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="font-display text-3xl font-normal leading-snug text-gofa-ink sm:text-4xl">
              {tHome('whyGofaHeading')}
            </h2>
          </div>
          <div className="md:col-span-7">
            <p className="text-lg leading-relaxed text-gofa-slate">
              {tHome('whyGofaBody')}
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
