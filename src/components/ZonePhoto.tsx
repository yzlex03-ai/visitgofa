import type { GofaPhoto } from '@/data/gofa-photos'

// Widths of the WebP copies made by scripts/photo-import/make-webp.mjs.
const PHONE_WIDTH = 480
const CARD_PHONE_WIDTH = 400
const CARD_WIDTH = 720
const THUMB_SMALL = 160
const THUMB_LARGE = 400

// A Tourism Department photo, served as WebP at phone and full width with the
// original JPEG as the fallback. These are plain files, not next/image: the
// image optimizer under next start once left the Maze photo's request open in
// CI until the browser test gave up.
export function ZonePhoto({
  photo,
  alt,
  sizes,
  priority = false,
  className = 'h-auto w-full',
  card = false,
  thumb = false,
}: {
  photo: GofaPhoto
  alt: string
  sizes: string
  /** Only for the page's main photo: load it first instead of lazily. */
  priority?: boolean
  /** Classes for the img; cards pass a fixed height with object-cover. */
  className?: string
  /** Use the 2:1 copies cut for place cards instead of the whole photo. */
  card?: boolean
  /** Use the square copies cut for the Gofa in pictures grid. */
  thumb?: boolean
}) {
  const base = photo.src.replace(/\.jpg$/, '')
  const phone = Math.min(PHONE_WIDTH, photo.width)
  const srcSet = thumb
    ? `${base}-thumb-${THUMB_SMALL}.webp ${THUMB_SMALL}w, ${base}-thumb-${THUMB_LARGE}.webp ${THUMB_LARGE}w`
    : card
      ? `${base}-card-${CARD_PHONE_WIDTH}.webp ${Math.min(CARD_PHONE_WIDTH, photo.width)}w, ${base}-card.webp ${Math.min(CARD_WIDTH, photo.width)}w`
      : `${base}-${PHONE_WIDTH}.webp ${phone}w, ${base}.webp ${photo.width}w`
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={srcSet}
        sizes={sizes}
      />
      <img
        src={photo.src}
        alt={alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={className}
      />
    </picture>
  )
}
