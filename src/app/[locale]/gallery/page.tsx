import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { GOFA_DESTINATIONS, tField } from '@/data/gofa-destinations'
import { GOFA_PHOTOS, PHOTO_CREDIT, type GofaPhoto } from '@/data/gofa-photos'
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
  const tGallery = await getTranslations({ locale, namespace: 'Gallery' })
  return {
    title: `${tGallery('heading')} | VisitGofa`,
    description: tGallery('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/gallery'),
  }
}

// Every photo the Gofa Zone Tourism Department posted that VisitGofa uses,
// grouped by place in the order of the Places page, each place's main photo
// first. Only photos already imported with their credit and post link appear:
// src/data/gofa-photos.ts is the list, and rights-flagged sets never reach it.
function photoGroups() {
  return GOFA_DESTINATIONS.map((place) => {
    const photos = GOFA_PHOTOS.filter((photo) => photo.placeSlug === place.slug)
    photos.sort((a, b) => Number(b.hero) - Number(a.hero))
    return { place, photos }
  }).filter((group) => group.photos.length > 0)
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const tGallery = await getTranslations('Gallery')
  const tBrand = await getTranslations('Brand')
  const tDest = await getTranslations('Destination')
  const groups = photoGroups()
  const firstPhotoId = groups[0]?.photos[0]?.id

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tGallery('heading'), path: '/gallery' },
  ])

  const caption = (photo: GofaPhoto) => (
    <figcaption className="mt-2 text-xs leading-relaxed text-gofa-slate">
      {tDest('photoBy')} {tField(PHOTO_CREDIT, typedLocale)} ·{' '}
      <time dateTime={photo.postedOn}>{formatGregorian(photo.postedOn, typedLocale)}</time> ·{' '}
      <a href={photo.postUrl} className="underline underline-offset-4">
        {tDest('photoOriginal')}
      </a>
    </figcaption>
  )

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <header className="border-b border-gofa-hair pb-8">
        <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{tGallery('heading')}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gofa-slate">{tGallery('intro')}</p>
        <nav aria-label={tGallery('jumpLabel')} className="mt-6">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {groups.map(({ place }) => (
              <li key={place.slug}>
                <a
                  href={`#${place.slug}`}
                  className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                >
                  {tField(place.title, typedLocale)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {groups.map(({ place, photos }, index) => (
        <section
          key={place.slug}
          id={place.slug}
          aria-labelledby={`${place.slug}-heading`}
          // Sections after the first are laid out only as they come near the
          // screen, so a phone fetches only the photos it is about to show
          // and the page stays inside its size budget. They keep their place
          // in reading order, search in the page and links to them still work.
          className={
            index === 0
              ? 'scroll-mt-24 border-b border-gofa-hair py-10'
              : 'scroll-mt-24 border-b border-gofa-hair py-10 [contain-intrinsic-size:auto_900px] [content-visibility:auto]'
          }
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-gofa-slate">{tField(place.woreda, typedLocale)}</p>
              <h2 id={`${place.slug}-heading`} className="mt-1 font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
                {tField(place.title, typedLocale)}
              </h2>
            </div>
            <Link
              href={`/${typedLocale}/destinations/${place.slug}`}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
            >
              {tGallery('placeLink')} →
            </Link>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <li key={photo.id}>
                <figure data-photo={photo.id}>
                  <ZonePhoto
                    photo={photo}
                    alt={tField(photo.alt, typedLocale)}
                    // A quarter of the page from 1024 px and a third from
                    // 640 px. On phones a tile is about 170 px wide; asking
                    // for 160 px lets a phone fetch the 160 px copy, which
                    // keeps the Amharic page inside its 500 KB budget, and
                    // phones with sharper screens still get the 400 px copy.
                    sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 160px"
                    priority={photo.id === firstPhotoId}
                    thumb
                    className="aspect-square h-auto w-full object-cover"
                  />
                  {caption(photo)}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
