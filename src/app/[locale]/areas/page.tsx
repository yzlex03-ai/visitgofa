import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { GOFA_DESTINATIONS, tField, type GofaDestination } from '@/data/gofa-destinations'
import { PHOTO_CREDIT, getPhotosForPlace } from '@/data/gofa-photos'
import { ZonePhoto } from '@/components/ZonePhoto'
import { formatGregorian } from '@/lib/dates'
import { buildAreasJsonLd, buildBreadcrumbJsonLd, buildCanonicalAlternates } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tAreas = await getTranslations({ locale, namespace: 'Areas' })
  return {
    title: `${tAreas('heading')} | VisitGofa`,
    description: tAreas('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/areas'),
  }
}

// Guides that name no woreda give their area as the whole zone.
const ZONE_WIDE = 'Gofa Zone'

// Places grouped by the woreda or area their own guide names, in the order the
// Places page lists them, with the zone-wide ones last. No woreda is added or
// corrected here: a guide's woreda line is the only source.
function areaGroups() {
  const groups = new Map<string, GofaDestination[]>()
  for (const place of GOFA_DESTINATIONS) {
    const key = place.woreda.en
    groups.set(key, [...(groups.get(key) ?? []), place])
  }
  const named = Array.from(groups.entries()).filter(([key]) => key !== ZONE_WIDE)
  const zoneWide = groups.get(ZONE_WIDE) ?? []
  return { named, zoneWide }
}

function areaId(label: string) {
  return 'area-' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export default async function AreasPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const tAreas = await getTranslations('Areas')
  const tBrand = await getTranslations('Brand')
  const tDest = await getTranslations('Destination')
  const { named, zoneWide } = areaGroups()

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tAreas('heading'), path: '/areas' },
  ])

  const areasJsonLd = buildAreasJsonLd(typedLocale, [
    ...named.map(([, places]) => ({ places, zoneWide: false })),
    ...(zoneWide.length ? [{ places: zoneWide, zoneWide: true }] : []),
  ])

  let firstPhoto = true

  const placeItem = (place: GofaDestination) => (
    <li key={place.slug} className="border-t border-gofa-hair pt-4 first:border-t-0 first:pt-0">
      <h3 className="font-display text-xl text-gofa-ink">
        <Link href={`/${typedLocale}/destinations/${place.slug}`} className="hover:text-gofa-emerald">
          {tField(place.title, typedLocale)}
        </Link>
      </h3>
      <p className="mt-1 text-xs font-semibold text-gofa-terracotta">{tField(place.tagline, typedLocale)}</p>
      <p className="mt-2 text-sm leading-relaxed text-gofa-slate">{tField(place.summary, typedLocale)}</p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <Link
          href={`/${typedLocale}/destinations/${place.slug}`}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
        >
          {tDest('viewDetails')}
        </Link>
        {place.coordinates && (
          <Link
            href={`/${typedLocale}/map?place=${place.slug}`}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
          >
            {tAreas('onMap')}
          </Link>
        )}
      </div>
    </li>
  )

  const area = (id: string, heading: string, places: GofaDestination[], note?: string) => {
    // The area's photo: the first of its places with a main photo.
    const photo = places.map((place) => getPhotosForPlace(place.slug).hero).find(Boolean)
    const priority = Boolean(photo) && firstPhoto
    if (photo) firstPhoto = false
    return (
      <section key={id} id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24 border-t border-gofa-hair py-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <h2 id={`${id}-heading`} className="font-display text-3xl font-normal text-gofa-ink">
              {heading}
            </h2>
            {note && <p className="mt-2 text-sm text-gofa-slate">{note}</p>}
            <ul className="mt-6 space-y-4">{places.map(placeItem)}</ul>
          </div>
          {photo && (
            <figure data-photo={photo.id} className="md:col-span-5">
              <ZonePhoto
                photo={photo}
                alt={tField(photo.alt, typedLocale)}
                // 5 of 12 columns from 768 px in a page at most 1280 px wide;
                // the full width less 16 px padding each side on phones.
                sizes="(min-width: 1280px) 500px, (min-width: 768px) 40vw, calc(100vw - 32px)"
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
        </div>
      </section>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([areasJsonLd, breadcrumbJsonLd]) }}
      />
      <header className="pb-8">
        <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{tAreas('heading')}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gofa-slate">{tAreas('intro')}</p>
        <p className="mt-3 max-w-3xl text-sm text-gofa-slate">{tAreas('mapNote')}</p>
        <nav aria-label={tAreas('jumpLabel')} className="mt-6">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {named.map(([key, places]) => (
              <li key={key}>
                <a
                  href={`#${areaId(key)}`}
                  className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                >
                  {tField(places[0].woreda, typedLocale)}
                </a>
              </li>
            ))}
            {zoneWide.length > 0 && (
              <li>
                <a
                  href="#area-unconfirmed"
                  className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                >
                  {tAreas('unconfirmedHeading')}
                </a>
              </li>
            )}
          </ul>
        </nav>
      </header>

      {named.map(([key, places]) => area(areaId(key), tField(places[0].woreda, typedLocale), places))}
      {zoneWide.length > 0 && area('area-unconfirmed', tAreas('unconfirmedHeading'), zoneWide, tAreas('unconfirmedBody'))}
    </main>
  )
}
