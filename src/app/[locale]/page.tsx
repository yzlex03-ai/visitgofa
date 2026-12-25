import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { GOFA_DESTINATIONS, getDestinationBySlug, tField } from '@/data/gofa-destinations'
import { PHOTO_CREDIT, getPhotosForPlace } from '@/data/gofa-photos'
import { getStoryBySlug } from '@/data/gofa-stories-events'
import { getLatestNews } from '@/data/gofa-news'
import { DestinationCard } from '@/components/DestinationCard'
import { ClothStripe } from '@/components/ClothStripe'
import { NewsList } from '@/components/NewsList'
import { InterestTiles } from '@/components/InterestTiles'
import { OFFICIAL_PAGES } from '@/data/gofa-official-pages'
import { ZonePhoto } from '@/components/ZonePhoto'
import { formatGregorian } from '@/lib/dates'
import { buildCanonicalAlternates, buildWebSiteJsonLd } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

// The opening photo: the Omo gorge escarpment in Melo Koza, from the Gofa Zone
// Tourism Department's own page (see src/data/gofa-photos.ts).
const OPENING_PLACE = 'melo-koza-omo-gorge-escarpment'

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
    title: `${tBrand('tagline')} | VisitGofa`,
    description: tHome('subheadline'),
    alternates: buildCanonicalAlternates(typedLocale, ''),
  }
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const tHome = await getTranslations('Home')
  const tPromise = await getTranslations('Promise')
  const tNav = await getTranslations('Nav')
  const tNews = await getTranslations('News')
  const tFooter = await getTranslations('Footer')
  const tDest = await getTranslations('Destination')
  const openingPlace = getDestinationBySlug(OPENING_PLACE)
  const openingPhoto = getPhotosForPlace(OPENING_PLACE).hero
  const webSiteJsonLd = buildWebSiteJsonLd(typedLocale)

  const featured = GOFA_DESTINATIONS.filter((d) => d.featured).slice(0, 3)
  const story = getStoryBySlug('gaze-masqala-and-yoo-masqala')
  const news = getLatestNews(3)

  const entries = [
    { href: `/${typedLocale}/destinations`, title: tNav('places'), body: tHome('entryPlacesBody') },
    { href: `/${typedLocale}/things-to-do`, title: tNav('thingsToDo'), body: tHome('entryThingsBody') },
    { href: `/${typedLocale}/events`, title: tNav('events'), body: tHome('entryEventsBody') },
    { href: `/${typedLocale}/plan`, title: tNav('plan'), body: tHome('entryPlanBody') },
  ]

  return (
    <main className="[overflow-wrap:anywhere]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />

      {/* 1. Opening: plain words beside a real photo from the Tourism Department. */}
      <section className="bg-gofa-forest text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7 lg:row-start-1">
            <p className="text-sm font-semibold text-white/85">{tHome('kicker')}</p>
            <h1 className="mt-4 font-display text-4xl font-normal leading-tight sm:text-6xl">
              {tHome('headline')}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/90">{tHome('subheadline')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/${typedLocale}/destinations`}
                className="inline-flex min-h-11 items-center bg-gofa-paper px-6 font-semibold text-gofa-forest transition-colors hover:bg-gofa-mist"
              >
                {tHome('ctaExplore')}
              </Link>
              <Link
                href={`/${typedLocale}/plan`}
                className="inline-flex min-h-11 items-center border border-white/80 px-6 font-semibold text-white transition-colors hover:bg-white hover:text-gofa-forest"
              >
                {tNav('plan')}
              </Link>
            </div>
          </div>
          {openingPhoto && openingPlace && (
            <figure data-photo={openingPhoto.id} className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
              <ZonePhoto
                photo={openingPhoto}
                alt={tField(openingPhoto.alt, typedLocale)}
                // 5 of 12 columns from 1024 px in a page at most 1280 px wide;
                // the full width less 16 px padding each side below that.
                sizes="(min-width: 1280px) 500px, (min-width: 1024px) 40vw, calc(100vw - 32px)"
                priority
              />
              <figcaption className="mt-3 text-xs leading-relaxed text-white/85">
                <Link
                  href={`/${typedLocale}/destinations/${openingPlace.slug}`}
                  className="font-semibold text-white underline underline-offset-4"
                >
                  {tField(openingPlace.title, typedLocale)}
                </Link>{' '}
                · {tDest('photoBy')} {tField(PHOTO_CREDIT, typedLocale)} ·{' '}
                <time dateTime={openingPhoto.postedOn}>{formatGregorian(openingPhoto.postedOn, typedLocale)}</time> ·{' '}
                <a href={openingPhoto.postUrl} className="underline underline-offset-4">
                  {tDest('photoOriginal')}
                </a>
              </figcaption>
            </figure>
          )}
          {/* After the photo on phones; under the headline from 1024 px. */}
          <div className="max-w-2xl border-l-4 border-gofa-stripe bg-white/10 p-5 lg:col-span-7 lg:row-start-2">
            <h2 className="font-semibold">{tHome('askFirstTitle')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/90">{tHome('askFirstBody')}</p>
            <Link
              href={`/${typedLocale}/plan/travel-with-care`}
              className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-white underline underline-offset-4"
            >
              {tPromise('planLink')}
            </Link>
          </div>
        </div>
        <ClothStripe />
      </section>

      {/* 2. Four ways in */}
      <section aria-labelledby="entry-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="entry-heading" className="sr-only">{tHome('entryHeading')}</h2>
        <ul className="grid gap-px border border-gofa-hair bg-gofa-hair sm:grid-cols-2 lg:grid-cols-4">
          {entries.map((entry) => (
            <li key={entry.href} className="bg-gofa-paper">
              <Link href={entry.href} className="group block h-full p-6 hover:bg-gofa-mist">
                <span className="font-display text-2xl text-gofa-forest group-hover:text-gofa-emerald">
                  {entry.title}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-gofa-slate">{entry.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Places to start with */}
      <section aria-labelledby="featured-heading" className="border-t border-gofa-hair bg-gofa-mist/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="featured-heading" className="font-display text-3xl font-normal text-gofa-ink sm:text-4xl">
                {tHome('featuredHeading')}
              </h2>
              <p className="mt-2 max-w-2xl text-gofa-slate">{tHome('featuredSub')}</p>
            </div>
            <Link
              href={`/${typedLocale}/destinations`}
              className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe decoration-2 underline-offset-4"
            >
              {tHome('ctaExplore')}
            </Link>
          </div>
          <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((dest) => (
              <DestinationCard key={dest.slug} destination={dest} locale={typedLocale} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interests, each with a Tourism Department photo. Below the places so
          a phone's first view loads fewer photos. */}
      <section aria-labelledby="interests-heading" className="border-t border-gofa-hair py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 id="interests-heading" className="font-display text-3xl font-normal text-gofa-ink sm:text-4xl">
            {tHome('categoriesHeading')}
          </h2>
          <p className="mt-2 max-w-2xl text-gofa-slate">{tHome('categoriesSub')}</p>
          <div className="mt-8">
            <InterestTiles locale={typedLocale} />
          </div>
        </div>
      </section>

      {/* 5. A story from the zone's own channels */}
      {story && (
        <section aria-labelledby="story-heading" className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-gofa-terracotta">{tHome('storyKicker')}</p>
            <h2 id="story-heading" className="mt-2 font-display text-3xl font-normal text-gofa-ink sm:text-4xl">
              {tField(story.title, typedLocale)}
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-lg leading-relaxed text-gofa-ink">{tField(story.excerpt, typedLocale)}</p>
            <blockquote className="mt-6 border-l-4 border-gofa-emerald pl-5 text-gofa-slate">
              {tField(story.pullQuote, typedLocale)}
            </blockquote>
            <Link
              href={`/${typedLocale}/stories/${story.slug}`}
              className="mt-6 inline-flex min-h-11 items-center bg-gofa-forest px-5 font-semibold text-white hover:bg-gofa-emerald"
            >
              {tHome('storyCta')}
            </Link>
          </div>
        </section>
      )}

      {/* 6. News from the zone's offices */}
      <section aria-labelledby="news-heading" className="border-t border-gofa-hair py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="news-heading" className="font-display text-3xl font-normal text-gofa-ink sm:text-4xl">
              {tNews('homeHeading')}
            </h2>
            <Link
              href={`/${typedLocale}/news`}
              className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe decoration-2 underline-offset-4"
            >
              {tNews('homeAll')}
            </Link>
          </div>
          <div className="mt-6">
            <NewsList items={news} locale={typedLocale} headingLevel="h3" />
          </div>
          <div className="mt-8 max-w-3xl border-l-4 border-gofa-stripe bg-gofa-mist/70 p-5">
            <h3 className="font-semibold text-gofa-forest">{tNews('followHeading')}</h3>
            <p className="mt-2 text-sm leading-relaxed text-gofa-ink">{tNews('followBody')}</p>
            <ul className="mt-1 text-sm">
              {OFFICIAL_PAGES.map((page) => (
                <li key={page.id}>
                  <a
                    href={page.url}
                    rel="noopener"
                    data-official-page={page.id}
                    className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                  >
                    {tFooter('followPage', { name: tField(page.name, typedLocale), platform: page.platform })}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 7. Getting here and the map */}
      <section className="bg-gofa-mist">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-normal text-gofa-ink">{tHome('whyGofaHeading')}</h2>
            <p className="mt-4 leading-relaxed text-gofa-slate">{tHome('whyGofaBody')}</p>
            <Link
              href={`/${typedLocale}/plan#travel-tips`}
              className="mt-5 inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe decoration-2 underline-offset-4"
            >
              {tHome('practicalCalloutCta')}
            </Link>
          </div>
          <div>
            <h2 className="font-display text-3xl font-normal text-gofa-ink">{tHome('mapHeading')}</h2>
            <p className="mt-4 leading-relaxed text-gofa-slate">{tHome('mapBody')}</p>
            <Link
              href={`/${typedLocale}/map`}
              className="mt-5 inline-flex min-h-11 items-center bg-gofa-forest px-5 font-semibold text-white hover:bg-gofa-emerald"
            >
              {tHome('mapCta')}
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Search the guides (a plain GET form: works without JavaScript) */}
      <section aria-labelledby="ask-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="ask-heading" className="font-display text-3xl font-normal text-gofa-ink">{tHome('askHeading')}</h2>
        <p className="mt-2 text-gofa-slate">{tHome('askSub')}</p>
        <form
          role="search"
          action={`/${typedLocale}/search`}
          method="get"
          className="mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="home-search-input" className="sr-only">{tHome('askHeading')}</label>
          <input
            id="home-search-input"
            type="search"
            name="q"
            maxLength={200}
            className="min-h-11 min-w-0 flex-1 border border-gofa-hair bg-gofa-paper px-4 py-3 text-base text-gofa-ink focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-gofa-emerald"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center bg-gofa-forest px-6 font-semibold text-white hover:bg-gofa-emerald"
          >
            {tNav('search')}
          </button>
        </form>
      </section>
    </main>
  )
}
