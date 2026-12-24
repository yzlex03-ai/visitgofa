import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { GOFA_CATEGORIES, getDestinationsByCategory, tField, type CategorySlug } from '@/data/gofa-destinations'
import { PHOTO_CREDIT, getPhotosForPlace, type GofaPhoto } from '@/data/gofa-photos'
import { formatGregorian } from '@/lib/dates'
import type { AppLocale } from '@/i18n/routing'
import { ClothStripe } from './ClothStripe'
import { ZonePhoto } from './ZonePhoto'

// Which place's main photo stands for each interest. Without an entry, or if
// that place has no photo, the first place in the interest with one is used;
// an interest with no photographed place shows the forest block instead.
const INTEREST_PHOTO_PLACE: Partial<Record<CategorySlug, string>> = {
  nature: 'sirso-protected-forest',
}

function interestPhoto(slug: CategorySlug): GofaPhoto | undefined {
  const chosen = INTEREST_PHOTO_PLACE[slug]
  const preferred = chosen ? getPhotosForPlace(chosen).hero : undefined
  if (preferred) return preferred
  for (const place of getDestinationsByCategory(slug)) {
    const hero = getPhotosForPlace(place.slug).hero
    if (hero) return hero
  }
  return undefined
}

// One photo tile per interest, each opening Things to do filtered to it. Every
// photo is credited with the department, the post's date and a link to it.
export async function InterestTiles({
  locale,
  headingLevel = 3,
  priorityFirst = false,
}: {
  locale: AppLocale
  headingLevel?: 2 | 3
  /** Only where the tiles open the page, so the first photo is on screen at once. */
  priorityFirst?: boolean
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const tDest = await getTranslations('Destination')

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {GOFA_CATEGORIES.map((category, index) => {
        const photo = interestPhoto(category.slug)
        const href = `/${locale}/things-to-do?interest=${category.slug}`
        const label = (
          <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-black/80 via-black/50 to-transparent p-5 pt-12 text-white">
            <Heading className="font-display text-2xl font-normal leading-snug">{tField(category.title, locale)}</Heading>
            <span className="mt-1 block text-sm text-white/90">{tField(category.subtitle, locale)}</span>
          </span>
        )
        return (
          <li key={category.slug} className="border border-gofa-hair bg-gofa-paper">
            {photo ? (
              <figure data-photo={photo.id}>
                <Link href={href} className="group relative block aspect-[2/1] overflow-hidden bg-gofa-forest">
                  <ZonePhoto
                    photo={photo}
                    alt={tField(photo.alt, locale)}
                    // Full width less 16 px padding each side on phones, half
                    // from 640 px and a third from 1024 px, at most 1280 px.
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, calc(100vw - 32px)"
                    priority={priorityFirst && index === 0}
                    card
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  {label}
                </Link>
                <ClothStripe />
                <figcaption className="px-5 py-3 text-xs leading-relaxed text-gofa-slate">
                  {tDest('photoBy')} {tField(PHOTO_CREDIT, locale)} ·{' '}
                  <time dateTime={photo.postedOn}>{formatGregorian(photo.postedOn, locale)}</time> ·{' '}
                  <a href={photo.postUrl} className="underline underline-offset-4">
                    {tDest('photoOriginal')}
                  </a>
                </figcaption>
              </figure>
            ) : (
              <>
                <Link href={href} className="relative block aspect-[2/1] overflow-hidden bg-gofa-forest">
                  {label}
                </Link>
                <ClothStripe />
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}
