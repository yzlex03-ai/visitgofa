import type { Metadata } from 'next'
import { SatelliteView } from '@/components/SatelliteView'
import { SavePlaceButton } from '@/components/SavePlaceButton'
import { ZonePhoto } from '@/components/ZonePhoto'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import {
  GOFA_DESTINATIONS,
  getCategoryBySlug,
  getDestinationBySlug,
  tField,
} from '@/data/gofa-destinations'
import {
  BUSINESS_CATEGORIES,
  GOFA_BUSINESSES,
  isPublicBusiness,
} from '@/data/gofa-businesses'
import { GOFA_CURATED_ITINERARIES } from '@/data/gofa-itineraries'
import { PHOTO_CREDIT, getPhotosForPlace, type GofaPhoto } from '@/data/gofa-photos'
import satelliteSources from '@/data/satellite-sources.json'
import { DestinationCard } from '@/components/DestinationCard'
import { ClothStripe } from '@/components/ClothStripe'
import { YouTubeEmbed } from '@/components/YouTubeEmbed'
import { findNearbyDestinations } from '@/lib/geo'
import { formatGregorian } from '@/lib/dates'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
  buildDestinationJsonLd,
} from '@/lib/schema-org'
import { routing, type AppLocale } from '@/i18n/routing'

// Only the listed pages exist. Any other address gets the server-rendered
// 404 in app/global-not-found.tsx, with the right <html lang>.
export const dynamicParams = false

export function generateStaticParams() {
  return routing.locales.flatMap(locale =>
    GOFA_DESTINATIONS.map(({ slug }) => ({ locale, slug })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const typedLocale = locale as AppLocale
  const destination = getDestinationBySlug(slug)
  if (!destination) {
    return { title: 'VisitGofa' }
  }
  return {
    title: `${tField(destination.title, typedLocale)} | VisitGofa`,
    description: tField(destination.summary, typedLocale),
    alternates: buildCanonicalAlternates(
      typedLocale,
      `/destinations/${destination.slug}`,
    ),
  }
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const typedLocale = locale as AppLocale
  const destination = getDestinationBySlug(slug)

  if (!destination) {
    notFound()
  }

  const source = destination.satellite && satelliteSources[destination.satellite.src]
  const category = getCategoryBySlug(destination.category)
  setRequestLocale(typedLocale)
  const tBrand = await getTranslations('Brand')
  const tCat = await getTranslations('Categories')
  const tDest = await getTranslations('Destination')
  const tDir = await getTranslations('Directory')
  const tPlan = await getTranslations('Plan')
  const tSaved = await getTranslations('Saved')
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tCat('allDestinations'), path: '/destinations' },
    {
      name: tField(destination.title, typedLocale),
      path: `/destinations/${destination.slug}`,
    },
  ])
  // Nearest mapped places when this one has a map point; otherwise places
  // with the same interest.
  const nearby = destination.coordinates
    ? findNearbyDestinations({ ...destination.coordinates, radiusKm: 200, limit: 4 })
        .filter((r) => r.destination.slug !== destination.slug)
        .slice(0, 3)
    : []
  const related = nearby.length
    ? nearby.map((r) => r.destination)
    : GOFA_DESTINATIONS.filter(
        (d) => d.slug !== destination.slug && d.category === destination.category,
      ).slice(0, 3)
  const distances = new Map(nearby.map((r) => [r.destination.slug, r.distanceKm]))
  // Sample listings stay hidden until real businesses are listed (D5).
  const relatedBusinesses = GOFA_BUSINESSES.filter(
    (b) => isPublicBusiness(b) && b.relatedDestinationSlugs.includes(destination.slug),
  )
  const facts = [
    { label: tDest('factWoreda'), value: tField(destination.woreda, typedLocale) },
    category && { label: tDest('factInterest'), value: tField(category.title, typedLocale) },
    destination.facts?.bestSeason && { label: tDest('factSeason'), value: tField(destination.facts.bestSeason, typedLocale) },
    destination.facts?.access && { label: tDest('factAccess'), value: tField(destination.facts.access, typedLocale) },
    destination.facts?.fee && { label: tDest('factFee'), value: tField(destination.facts.fee, typedLocale) },
    destination.facts?.timeToAllow && { label: tDest('factTime'), value: tField(destination.facts.timeToAllow, typedLocale) },
  ].filter((f): f is { label: string; value: string } => Boolean(f))
  const photos = getPhotosForPlace(destination.slug)
  // Credit line under each photo: who posted it, when, and a link to the post.
  const photoCredit = (photo: GofaPhoto) => (
    <>
      {tDest('photoBy')} {tField(PHOTO_CREDIT, typedLocale)} ·{' '}
      <time dateTime={photo.postedOn}>{formatGregorian(photo.postedOn, typedLocale)}</time> ·{' '}
      <a href={photo.postUrl} className="underline underline-offset-4">
        {tDest('photoOriginal')}
      </a>
    </>
  )
  // Structured data holds what the page shows: its photos, their credit and
  // the facts box, nothing more.
  const jsonLd = buildDestinationJsonLd(destination, typedLocale, {
    photos: [...(photos.hero ? [photos.hero] : []), ...photos.gallery],
    facts,
  })
  const matchingItineraries = GOFA_CURATED_ITINERARIES.filter((it) =>
    it.destinationSlugs.includes(destination.slug),
  )

  return (
    <main className="[overflow-wrap:anywhere]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([jsonLd, breadcrumbJsonLd]),
        }}
      />
      {/* Hero Banner */}
      <section className="bg-gofa-forest text-white">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <Link
            href={`/${typedLocale}/destinations`}
            className="inline-block text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white"
          >
            ← {tDest('backToExplore')}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium">
            {category && (
              <Link
                href={`/${typedLocale}/things-to-do?interest=${category.slug}`}
                className="bg-black/40 px-3 py-1 backdrop-blur-sm hover:bg-black/60"
              >
                {tField(category.title, typedLocale)}
              </Link>
            )}
            <span className="bg-black/40 px-3 py-1 backdrop-blur-sm">
              {tField(destination.woreda, typedLocale)}
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-4xl font-normal leading-tight sm:text-6xl">
            {tField(destination.title, typedLocale)}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/90">
            {tField(destination.tagline, typedLocale)}
          </p>
          <div className="no-print mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <SavePlaceButton
              slug={destination.slug}
              labels={{ save: tSaved('save'), saved: tSaved('saved') }}
            />
            <Link
              href={`/${typedLocale}/plan/saved`}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-white underline underline-offset-4"
            >
              {tSaved('openSheet')}
            </Link>
          </div>
        </div>
        <ClothStripe />
      </section>
      {destination.addedFromZoneSources && (
        <p className="border-b border-gofa-hair bg-gofa-paper">
          <span className="mx-auto block max-w-7xl border-l-4 border-gofa-stripe px-6 py-4 text-sm text-gofa-ink">
            {tDest('newPlaceNotice')}
          </span>
        </p>
      )}

      <section aria-labelledby="sources" className="border-b border-gofa-hair bg-gofa-mist">
        <div className="mx-auto max-w-7xl px-6 py-7 text-sm leading-relaxed text-gofa-slate">
          <h2 id="sources" className="font-semibold text-gofa-forest">
            {tDest('sources')} · <time dateTime={destination.reviewedOn}>{destination.reviewedOn}</time>
          </h2>
          <p className="mt-1">{tDest('scope')}</p>
          <ul className="mt-3 space-y-1">
            {destination.sources.map(source => (
              <li key={source.url}>
                <a href={source.url} className="underline underline-offset-4">{source.label}</a>
                {source.indexed && <span> · {tDest('indexed')}</span>}
              </li>
            ))}
          </ul>
          {destination.sameAs?.length ? (
            <p className="mt-3">
              {tDest('sameAs')}{' '}
              {destination.sameAs.map((link, i) => (
                <span key={link.url}>
                  {i > 0 && ' · '}
                  <a href={link.url} lang="en" className="underline underline-offset-4">{link.label}</a>
                </span>
              ))}
            </p>
          ) : null}
        </div>
      </section>

      {/* Main Content Body */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {photos.hero && (
            <figure data-photo={photos.hero.id} className="mb-10">
              <ZonePhoto
                photo={photos.hero}
                alt={tField(photos.hero.alt, typedLocale)}
                // The story column is 7 of 12 columns from 1024 px, and the
                // page has 24 px padding on each side below that.
                sizes="(min-width: 1280px) 700px, (min-width: 1024px) 55vw, calc(100vw - 48px)"
                priority
              />
              <figcaption className="mt-2 text-xs leading-relaxed text-gofa-slate">
                {photoCredit(photos.hero)}
              </figcaption>
            </figure>
          )}
          <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
            {tDest('story')}
          </h2>
          <p className="mt-4 text-lg font-medium leading-relaxed text-gofa-ink">
            {tField(destination.summary, typedLocale)}
          </p>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-gofa-slate">
            {destination.story.map((paragraph, idx) => (
              <p key={idx}>{tField(paragraph, typedLocale)}</p>
            ))}
          </div>

          {destination.satellite && source?.destination === destination.slug && (
            <figure data-satellite className="mt-8">
              <SatelliteView
                src={destination.satellite.src}
                alt={tField(destination.satellite.alt, typedLocale)}
                width={source.window[2]}
                height={source.window[3]}
                sizes="(min-width: 1280px) 700px, (min-width: 1024px) 55vw, calc(100vw - 48px)"
              />
              <figcaption className="mt-2 text-xs leading-relaxed text-gofa-slate">
                {tField(destination.satellite.caption, typedLocale)} · {tDest('satellite')} ·{' '}
                <a href={source.catalog} className="underline">
                  {source.platform} ·{' '}
                  <time dateTime={source.acquiredAt} dir="ltr">
                    {source.acquiredAt.slice(0, 19).replace('T', ' ')} UTC
                  </time>
                </a>
                <br />
                <a
                  href="https://dataspace.copernicus.eu/terms-and-conditions"
                  lang="en"
                  className="underline"
                >
                  Contains modified Copernicus Sentinel data {source.acquiredAt.slice(0, 4)}
                </a>
              </figcaption>
            </figure>
          )}
          <div className="mt-12 border-t border-gofa-hair pt-8">
            <h3 className="font-display text-2xl font-normal text-gofa-ink">
              {tDest('highlights')}
            </h3>
            <ul className="mt-4 space-y-3">
              {destination.highlights.map((item, idx) => (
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
        </div>

        {/* Sidebar: Activities & Practical Tips */}
        <aside className="space-y-8 lg:col-span-5">
          <div className="border-t-4 border-gofa-emerald bg-gofa-paper p-6 shadow-[0_0_0_1px_var(--gofa-hair)]">
            <h2 className="font-display text-xl font-normal text-gofa-forest">{tDest('factsHeading')}</h2>
            <dl className="mt-4 divide-y divide-gofa-hair text-sm">
              {facts.map((fact) => (
                <div key={fact.label} className="grid grid-cols-3 gap-3 py-2.5">
                  <dt className="font-semibold text-gofa-slate">{fact.label}</dt>
                  <dd className="col-span-2 text-gofa-ink">{fact.value}</dd>
                </div>
              ))}
              <div className="grid grid-cols-3 gap-3 py-2.5">
                <dt className="font-semibold text-gofa-slate">{tDest('factChecked')}</dt>
                <dd className="col-span-2 text-gofa-ink">
                  <time dateTime={destination.reviewedOn}>{destination.reviewedOn}</time>
                </dd>
              </div>
            </dl>
          </div>
          {destination.toConfirm && destination.toConfirm.length > 0 && (
            <div className="border-l-4 border-gofa-stripe bg-gofa-mist/60 p-6">
              <h2 className="font-display text-xl font-normal text-gofa-ochre">{tDest('toConfirmHeading')}</h2>
              <p className="mt-2 text-sm text-gofa-slate">{tDest('toConfirmSub')}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-gofa-ink">
                {destination.toConfirm.map((item, idx) => (
                  <li key={idx}>{tField(item, typedLocale)}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="border border-gofa-hair bg-gofa-mist/60 p-6">
            <h3 className="font-display text-xl font-normal text-gofa-forest">
              {tDest('activities')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-gofa-ink">
              {destination.activities.map((act, idx) => (
                <li
                  key={idx}
                  className="border-b border-gofa-hair/70 pb-2.5 last:border-b-0 last:pb-0"
                >
                  {tField(act, typedLocale)}
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-gofa-hair bg-gofa-paper p-6">
            <h3 className="font-display text-xl font-normal text-gofa-ochre">
              {tDest('practicalTips')}
            </h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-gofa-slate">
              {destination.practicalTips.map((tip, idx) => (
                <li key={idx}>• {tField(tip, typedLocale)}</li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      {photos.gallery.length > 0 && (
        <section aria-labelledby="photos-heading" className="border-t border-gofa-hair py-14">
          <div className="mx-auto max-w-7xl px-6">
            <h2 id="photos-heading" className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {tDest('photosHeading')}
            </h2>
            <p className="mt-2 text-sm text-gofa-slate">{tDest('photosNotice')}</p>
            <ul className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {photos.gallery.map((photo) => (
                <li key={photo.id}>
                  <figure data-photo={photo.id}>
                    <ZonePhoto
                      photo={photo}
                      alt={tField(photo.alt, typedLocale)}
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, calc(100vw - 48px)"
                    />
                    <figcaption className="mt-2 text-xs leading-relaxed text-gofa-slate">
                      {photoCredit(photo)}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {destination.videos && destination.videos.length > 0 && (
        <section aria-labelledby="videos-heading" className="border-t border-gofa-hair py-14">
          <div className="mx-auto max-w-7xl px-6">
            <h2 id="videos-heading" className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {tDest('videosHeading')}
            </h2>
            <p className="mt-2 text-sm text-gofa-slate">{tDest('videoNotice')}</p>
            <div className="mt-6 grid gap-8 md:grid-cols-2">
              {destination.videos.map((video) => (
                // A plain block, not a figure: figures here are the satellite view and photos.
                <div key={video.youtubeId}>
                  <YouTubeEmbed
                    id={video.youtubeId}
                    title={tField(video.title, typedLocale)}
                    playLabel={tDest('videoPlay')}
                  />
                  <p className="mt-2 text-sm text-gofa-slate">
                    {tField(video.title, typedLocale)} · {tDest('videoBy')} {video.channel}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {destination.tour360 && (
        <section aria-labelledby="tour-heading" className="border-t border-gofa-hair py-14">
          <div className="mx-auto max-w-7xl px-6">
            <h2 id="tour-heading" className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {tDest('tour360Heading')}
            </h2>
            <div className="mt-6 aspect-video w-full bg-gofa-ink">
              <iframe
                src={destination.tour360.url}
                title={tField(destination.tour360.title, typedLocale)}
                loading="lazy"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
            <p className="mt-2 text-sm text-gofa-slate">
              {tDest('tour360Credit')} {destination.tour360.credit}
            </p>
          </div>
        </section>
      )}

      {/* Recommended Curated Itineraries Including This Destination */}
      {matchingItineraries.length > 0 && (
        <section className="border-t border-gofa-hair bg-gofa-mist/40 py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
                  {tDest('recommendedItinerariesHeading')}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-gofa-slate">
                  {tDest('recommendedItinerariesSub')}
                </p>
              </div>
              <Link
                href={`/${typedLocale}/plan/builder`}
                className="bg-gofa-forest px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-gofa-emerald"
              >
                {tDest('openTripPlanner')} →
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {matchingItineraries.map((it) => (
                <article
                  key={it.slug}
                  className="flex flex-col justify-between border border-gofa-hair bg-gofa-paper p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="bg-gofa-forest px-2.5 py-0.5 font-mono font-semibold text-white">
                        {it.durationDays} {tPlan('durationDaysLabel')}
                      </span>
                      <span className="bg-amber-900/15 px-2 py-0.5 font-medium text-amber-950">
                        {tPlan('estimateOnlyBadge')}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-normal text-gofa-ink">
                      {tField(it.title, typedLocale)}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-gofa-slate">
                      {tField(it.tagline, typedLocale)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-gofa-hair/70 pt-3 text-xs">
                    <span className="font-mono text-gofa-ink">
                      ≈ ETB{' '}
                      {it.illustrativeDefaultBudget.estimatedPerPersonEtb.toLocaleString()}{' '}
                      (${it.illustrativeDefaultBudget.estimatedPerPersonUsd})
                    </span>
                    <Link
                      href={`/${typedLocale}/plan/${it.slug}`}
                      className="font-semibold text-gofa-forest hover:underline"
                    >
                      {tPlan('viewFullItineraryPage')} →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Connected Local Businesses & Services */}
      {relatedBusinesses.length > 0 && (
        <section className="border-t border-gofa-hair bg-gofa-paper py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
                  {tDest('relatedServicesHeading')}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-gofa-slate">
                  {tDest('relatedServicesSub')}
                </p>
              </div>
              <Link
                href={`/${typedLocale}/directory`}
                className="border border-gofa-forest px-4 py-2 text-xs font-semibold text-gofa-forest transition-colors hover:bg-gofa-forest hover:text-white"
              >
                {tDest('browseAllServices')} →
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedBusinesses.map((biz) => {
                const catMeta = BUSINESS_CATEGORIES.find(
                  (c) => c.slug === biz.businessType,
                )
                return (
                  <div
                    key={biz.slug}
                    className="flex flex-col justify-between border border-gofa-hair bg-gofa-mist/40 p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-gofa-forest">
                          {catMeta
                            ? tField(catMeta.label, typedLocale)
                            : biz.businessType}
                        </span>
                        <span className="bg-amber-900/15 px-2 py-0.5 text-xs font-medium text-amber-950">
                          {tDir('badgeSample')}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-normal text-gofa-ink">
                        {tField(biz.name, typedLocale)}
                      </h3>
                      <p className="mt-1.5 text-xs text-gofa-slate">
                        {tField(biz.tagline, typedLocale)}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-gofa-hair/70 flex items-center justify-between text-xs">
                      <span className="text-gofa-slate">
                        {tField(biz.town, typedLocale)}
                      </span>
                      <Link
                        href={`/${typedLocale}/directory/${biz.slug}`}
                        className="font-semibold text-gofa-forest hover:underline"
                      >
                        {tDir('viewDetails')} →
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Related Destinations */}
      <section className="border-t border-gofa-hair bg-gofa-mist/50 py-16">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
            {tDest('nearbyHeading')}
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {related.map((dest) => (
              <div key={dest.slug}>
                <DestinationCard destination={dest} locale={typedLocale} />
                {distances.has(dest.slug) && (
                  <p className="mt-2 text-sm text-gofa-slate">
                    {distances.get(dest.slug)} {tDest('kmAway')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
