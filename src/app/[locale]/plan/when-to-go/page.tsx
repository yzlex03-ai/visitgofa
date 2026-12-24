import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { tField } from '@/data/gofa-destinations'
import { PLANNER_CAUTIONS } from '@/data/gofa-itineraries'
import { MONTH_NOTES, seasonForMonth } from '@/data/gofa-months'
import { GOFA_PHOTOS, PHOTO_CREDIT, type GofaPhoto } from '@/data/gofa-photos'
import { getStoryBySlug } from '@/data/gofa-stories-events'
import { ZonePhoto } from '@/components/ZonePhoto'
import { formatGregorian, formatMonthName } from '@/lib/dates'
import { buildBreadcrumbJsonLd, buildCanonicalAlternates } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tMonths = await getTranslations({ locale, namespace: 'Months' })
  return {
    title: `${tMonths('heading')} | VisitGofa`,
    description: tMonths('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/plan/when-to-go'),
  }
}

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

// One photo the Tourism Department posted in the month: a place's main photo
// if there is one, else the month's first. A month with no posts shows none.
function photoForMonth(month: number): GofaPhoto | undefined {
  const posted = GOFA_PHOTOS.filter((photo) => Number(photo.postedOn.slice(5, 7)) === month)
  return posted.find((photo) => photo.hero) ?? posted[0]
}

export default async function MonthsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const tMonths = await getTranslations('Months')
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tDest = await getTranslations('Destination')
  const tStories = await getTranslations('Stories')

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('plan'), path: '/plan' },
    { name: tMonths('heading'), path: '/plan/when-to-go' },
  ])

  let firstPhoto = true

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <header className="border-b border-gofa-hair pb-8">
        <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{tMonths('heading')}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gofa-slate">{tMonths('intro')}</p>
        <p className="mt-4 max-w-3xl border-l-4 border-gofa-stripe pl-4 text-sm leading-relaxed text-gofa-ink">
          {tField(PLANNER_CAUTIONS.seasonal_guide, typedLocale)}
        </p>
      </header>

      <ol className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {MONTHS.map((month) => {
          const season = seasonForMonth(month)
          const notes = MONTH_NOTES.filter((note) => note.month === month)
          const photo = photoForMonth(month)
          const priority = Boolean(photo) && firstPhoto
          if (photo) firstPhoto = false
          return (
            <li key={month} id={`month-${month}`} className="flex flex-col border border-gofa-hair bg-gofa-paper">
              <div className="p-5">
                <h2 id={`month-${month}-heading`} className="font-display text-2xl font-normal text-gofa-ink">
                  {formatMonthName(month, typedLocale)}
                </h2>
                {season && (
                  <>
                    <p className="mt-1 text-xs font-semibold text-gofa-terracotta">{tField(season.title, typedLocale)}</p>
                    <p className="mt-3 text-sm leading-relaxed text-gofa-slate">{tField(season.weatherAndTerrainSummary, typedLocale)}</p>
                    <p className="mt-2 text-sm leading-relaxed text-gofa-slate">
                      <span className="font-semibold text-gofa-ink">{tMonths('roadsLabel')}</span>{' '}
                      {tField(season.roadAnd4x4Advisory, typedLocale)}
                    </p>
                  </>
                )}
                {notes.map((note) => {
                  const story = note.storySlug ? getStoryBySlug(note.storySlug) : undefined
                  return (
                    <div key={note.sourceUrl} className="mt-4 border-l-4 border-gofa-stripe pl-4">
                      <p className="text-xs font-semibold text-gofa-forest">{tMonths('festivalLabel')}</p>
                      <p className="mt-1 text-sm leading-relaxed text-gofa-ink">{tField(note.text, typedLocale)}</p>
                      <p className="mt-1 text-xs text-gofa-slate">
                        {tMonths('sourceLabel')} ·{' '}
                        <time dateTime={note.sourceDate}>{formatGregorian(note.sourceDate, typedLocale)}</time> ·{' '}
                        <a href={note.sourceUrl} className="underline underline-offset-4">
                          {tDest('photoOriginal')}
                        </a>
                      </p>
                      {story && (
                        <Link
                          href={`/${typedLocale}/stories/${story.slug}`}
                          className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                        >
                          {tStories('readStory')}
                        </Link>
                      )}
                    </div>
                  )
                })}
              </div>
              {photo && (
                <figure data-photo={photo.id} className="mt-auto border-t border-gofa-hair p-5 pt-4">
                  <p className="mb-2 text-xs font-semibold text-gofa-forest">{tMonths('photoLabel')}</p>
                  <ZonePhoto
                    photo={photo}
                    alt={tField(photo.alt, typedLocale)}
                    // A third of the page from 1024 px, half from 768 px, and
                    // the full width less padding on phones.
                    sizes="(min-width: 1024px) 380px, (min-width: 768px) 45vw, calc(100vw - 72px)"
                    priority={priority}
                    card
                    className="aspect-[2/1] h-auto w-full object-cover"
                  />
                  <figcaption className="mt-2 text-xs leading-relaxed text-gofa-slate">
                    {tDest('photoBy')} {tField(PHOTO_CREDIT, typedLocale)} ·{' '}
                    <time dateTime={photo.postedOn}>{formatGregorian(photo.postedOn, typedLocale)}</time> ·{' '}
                    <a href={photo.postUrl} className="underline underline-offset-4">
                      {tDest('photoOriginal')}
                    </a>
                  </figcaption>
                </figure>
              )}
            </li>
          )
        })}
      </ol>
      <p className="mt-8 max-w-3xl text-xs leading-relaxed text-gofa-slate">{tMonths('photoNote')}</p>
    </main>
  )
}
