import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import {
  searchDisclosure,
  searchGofaKnowledge,
  type KnowledgeEntityType,
  type KnowledgeProvenanceType,
} from '@/lib/rag'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
  buildWebSiteJsonLd,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

// The page is rendered on the server from the query string, so it works
// without JavaScript and sends no search index to the visitor's phone.
const ENTITY_TYPE_ORDER: Array<KnowledgeEntityType | 'all'> = [
  'all',
  'destination',
  'itinerary',
  'story',
  'event',
  'practical_guide',
  'page',
  'trail',
  'seasonal_guide',
  'gateway_corridor',
  'business',
]

const MAX_QUERY_LENGTH = 200
const RESULT_LIMIT = 18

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
    alternates: buildCanonicalAlternates(typedLocale, '/search'),
  }
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string | string[]; type?: string | string[] }>
}) {
  const { locale } = await params
  const { q, type } = await searchParams
  const typedLocale = locale as AppLocale
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const t = await getTranslations('Assistant')

  const query = typeof q === 'string' ? q.slice(0, MAX_QUERY_LENGTH).trim() : ''
  const entityType = ENTITY_TYPE_ORDER.find((item) => item === type) ?? 'all'
  const searched = query.length > 0 || entityType !== 'all'
  const results = searched
    ? searchGofaKnowledge({ query, locale: typedLocale, entityType, limit: RESULT_LIMIT })
    : []

  const typeLabel: Record<KnowledgeEntityType | 'all', string> = {
    all: t('typeAll'),
    destination: t('typeDestination'),
    category: t('typeDestination'),
    itinerary: t('typeItinerary'),
    business: t('typeBusiness'),
    trail: t('typeTrail'),
    seasonal_guide: t('typeSeason'),
    gateway_corridor: t('typeGateway'),
    story: t('typeStory'),
    event: t('typeEvent'),
    practical_guide: t('typePractical'),
    page: t('typePage'),
  }

  const badge = (recordType: KnowledgeProvenanceType) => {
    if (recordType === 'sample_test_record') {
      return { text: t('badgeSample'), className: 'border border-gofa-ochre/40 text-gofa-ochre' }
    }
    if (recordType === 'planning_estimate') {
      return { text: t('badgeEstimate'), className: 'border border-gofa-ochre/40 text-gofa-terracotta' }
    }
    return { text: t('badgeVerified'), className: 'border border-gofa-hair text-gofa-forest' }
  }

  const filterHref = (item: KnowledgeEntityType | 'all') => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    if (item !== 'all') next.set('type', item)
    const suffix = next.toString()
    return `/${typedLocale}/search${suffix ? `?${suffix}` : ''}`
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('search'), path: '/search' },
  ])
  const webSiteJsonLd = buildWebSiteJsonLd(typedLocale)

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 [overflow-wrap:anywhere]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd, webSiteJsonLd]),
        }}
      />

      <div className="border-b border-gofa-hair pb-10">
        <p className="text-sm font-semibold text-gofa-terracotta">{t('kicker')}</p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {t('heading')}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-gofa-slate">{t('subheading')}</p>

        <form
          role="search"
          action={`/${typedLocale}/search`}
          method="get"
          className="mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="min-w-0 flex-1">
            <label
              htmlFor="gofa-unified-search-input"
              className="block text-sm font-semibold text-gofa-forest"
            >
              {t('searchInputLabel')}
            </label>
            <input
              id="gofa-unified-search-input"
              type="search"
              name="q"
              defaultValue={query}
              maxLength={MAX_QUERY_LENGTH}
              placeholder={t('searchInputPlaceholder')}
              className="mt-2 min-h-11 w-full min-w-0 border border-gofa-hair bg-gofa-paper px-4 py-3 text-base text-gofa-ink focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-gofa-emerald"
            />
          </div>
          {entityType !== 'all' && <input type="hidden" name="type" value={entityType} />}
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center bg-gofa-forest px-6 font-semibold text-white hover:bg-gofa-emerald"
          >
            {tNav('search')}
          </button>
        </form>

        <p className="mt-6 max-w-3xl border-l-4 border-gofa-stripe pl-4 text-sm leading-relaxed text-gofa-slate">
          <strong className="font-semibold text-gofa-forest">{t('groundingBannerTitle')}:</strong>{' '}
          {t('groundingBannerBody')}
        </p>
      </div>

      <nav aria-label={t('filterEntityTypeLabel')} className="mt-8">
        <p className="text-sm font-semibold text-gofa-forest">{t('filterEntityTypeLabel')}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {ENTITY_TYPE_ORDER.map((item) => (
            <li key={item}>
              <Link
                href={filterHref(item)}
                aria-current={entityType === item ? 'page' : undefined}
                className={
                  entityType === item
                    ? 'inline-flex min-h-11 items-center bg-gofa-forest px-3 text-sm font-semibold text-white'
                    : 'inline-flex min-h-11 items-center border border-gofa-hair bg-gofa-paper px-3 text-sm text-gofa-ink hover:border-gofa-emerald'
                }
              >
                {typeLabel[item]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {searched && (
        <section aria-labelledby="search-results-heading" className="mt-10">
          {/* The count is announced when it changes. role="status" sits on a
              wrapper so the heading keeps its heading role. */}
          <div role="status">
            <h2 id="search-results-heading" className="text-sm text-gofa-slate">
              {t('searchResultsCount')}: <strong className="text-gofa-ink">{results.length}</strong>
            </h2>
          </div>

          {results.length === 0 ? (
            <p className="mt-6 border border-gofa-hair bg-gofa-paper p-6 text-gofa-slate">
              {t('noSearchResults')}
            </p>
          ) : (
            <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {results.map(({ chunk }) => {
                const mark = badge(chunk.recordType)
                const disclosure = searchDisclosure(chunk)
                return (
                  <li key={chunk.id}>
                    <article className="flex h-full flex-col justify-between border border-gofa-hair bg-gofa-paper p-5 hover:border-gofa-emerald">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-gofa-terracotta">
                            {typeLabel[chunk.entityType]}
                          </span>
                          <span className={`px-2 py-0.5 ${mark.className}`}>{mark.text}</span>
                        </div>
                        <h3 className="mt-3 font-display text-xl font-normal text-gofa-ink">
                          <Link href={chunk.canonicalPath} className="hover:underline">
                            {chunk.title}
                          </Link>
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-gofa-slate">{chunk.summary}</p>
                        {disclosure && (
                          <p className="mt-2 text-sm leading-relaxed text-gofa-ink">{disclosure}</p>
                        )}
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}
    </main>
  )
}
