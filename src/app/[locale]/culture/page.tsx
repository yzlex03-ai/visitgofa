import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getCategoryBySlug, getDestinationBySlug, tField, type GofaDestination } from '@/data/gofa-destinations'
import { PHOTO_CREDIT, getPhotosForPlace, type GofaPhoto } from '@/data/gofa-photos'
import { GOFA_EVENTS, getStoryBySlug } from '@/data/gofa-stories-events'
import { ClothStripe } from '@/components/ClothStripe'
import { ZonePhoto } from '@/components/ZonePhoto'
import { formatGregorian } from '@/lib/dates'
import { buildBreadcrumbJsonLd, buildCanonicalAlternates } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tCulture = await getTranslations({ locale, namespace: 'Culture' })
  return {
    title: `${tCulture('heading')} | VisitGofa`,
    description: tCulture('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/culture'),
  }
}

// A page in the spirit of Visit Oromia's culture story: short sections, each
// pointing to a guide. Every line here is already on the site with its
// sources: place summaries from src/data, the About page's headings and the
// festival entries the Events page shows. Nothing is written here that a
// guide doesn't already say, and stories without sources stay out.
const PEOPLE_PLACE = 'oyda-cultural-villages-and-terraces'
const HISTORY_PLACE = 'ancient-gofa-royal-hilltop-heritage'
const FAITH_PLACES = ['gelta-st-michael-church', 'uba-debre-tsehay-museum']
const MARKET_PLACE = 'sawla-highland-skyline-and-market'

// The place's main photo, or its first photo when it has no main one.
function placePhoto(slug: string): GofaPhoto | undefined {
  const { hero, gallery } = getPhotosForPlace(slug)
  return hero ?? gallery[0]
}

export default async function CulturePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const tCulture = await getTranslations('Culture')
  const tAbout = await getTranslations('About')
  const tHome = await getTranslations('Home')
  const tPromise = await getTranslations('Promise')
  const tBrand = await getTranslations('Brand')
  const tDest = await getTranslations('Destination')
  const tStories = await getTranslations('Stories')

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tCulture('heading'), path: '/culture' },
  ])

  // Only the first photo on the page loads straight away.
  let firstPhoto = true
  const photoFigure = (photo: GofaPhoto) => {
    const priority = firstPhoto
    firstPhoto = false
    return (
      <figure data-photo={photo.id}>
        <ZonePhoto
          photo={photo}
          alt={tField(photo.alt, typedLocale)}
          // Half the page from 768 px, at most 1280 px; full width less 16 px
          // padding each side on phones.
          sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, calc(100vw - 32px)"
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
    )
  }

  const guideLink = (place: GofaDestination) => (
    <Link
      href={`/${typedLocale}/destinations/${place.slug}`}
      className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
    >
      {tCulture('readGuide')}: {tField(place.title, typedLocale)}
    </Link>
  )

  // One place: its tagline, summary and guide link, with its photo if it has one.
  const placeBlock = (slug: string) => {
    const place = getDestinationBySlug(slug)
    if (!place) return null
    const photo = placePhoto(slug)
    return (
      <div key={slug} className="grid gap-6 md:grid-cols-2 md:items-start">
        <div>
          <h3 className="font-display text-xl text-gofa-ink">{tField(place.title, typedLocale)}</h3>
          <p className="mt-1 text-xs font-semibold text-gofa-terracotta">{tField(place.tagline, typedLocale)}</p>
          <p className="mt-3 leading-relaxed text-gofa-slate">{tField(place.summary, typedLocale)}</p>
          {guideLink(place)}
        </div>
        {photo && photoFigure(photo)}
      </div>
    )
  }

  const section = (id: string, heading: string, children: ReactNode) => (
    <section key={id} aria-labelledby={id} className="border-t border-gofa-hair py-12">
      <h2 id={id} className="font-display text-3xl font-normal text-gofa-ink">
        {heading}
      </h2>
      <div className="mt-6 space-y-10">{children}</div>
    </section>
  )

  const festivals = GOFA_EVENTS.filter((event) => event.eventType === 'cultural_festival')
  const cultureCategory = getCategoryBySlug('culture')

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <header className="pb-10">
        <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{tCulture('heading')}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gofa-slate">{tCulture('intro')}</p>
      </header>
      <ClothStripe />

      {section(
        'people',
        tAbout('peopleHeading'),
        placeBlock(PEOPLE_PLACE),
      )}

      {section(
        'history',
        tAbout('historyHeading'),
        placeBlock(HISTORY_PLACE),
      )}

      {section(
        'festivals',
        tCulture('festivalsHeading'),
        <ul className="grid gap-8 md:grid-cols-2">
          {festivals.map((event) => {
            const story = event.storySlug ? getStoryBySlug(event.storySlug) : undefined
            return (
              <li key={event.slug} className="border-l-4 border-gofa-stripe pl-5">
                <h3 className="font-display text-xl text-gofa-ink">{tField(event.title, typedLocale)}</h3>
                <p className="mt-1 text-sm text-gofa-slate">
                  <span className="font-semibold">{tCulture('whenLabel')}</span> {tField(event.seasonWindow, typedLocale)}
                </p>
                <p className="mt-3 leading-relaxed text-gofa-slate">{tField(event.summary, typedLocale)}</p>
                {story && (
                  <Link
                    href={`/${typedLocale}/stories/${story.slug}`}
                    className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                  >
                    {tStories('readStory')}: {tField(story.title, typedLocale)}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>,
      )}

      {section('faith', tCulture('faithHeading'), FAITH_PLACES.map((slug) => placeBlock(slug)))}

      {section('market', tCulture('marketHeading'), placeBlock(MARKET_PLACE))}

      {section(
        'respect',
        tHome('askFirstTitle'),
        <div className="max-w-3xl space-y-3 leading-relaxed text-gofa-ink">
          <p>{tHome('askFirstBody')}</p>
          {cultureCategory && <p>{tField(cultureCategory.description, typedLocale)}</p>}
          <Link
            href={`/${typedLocale}/plan/travel-with-care`}
            className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
          >
            {tPromise('planLink')}
          </Link>
        </div>,
      )}
    </main>
  )
}
