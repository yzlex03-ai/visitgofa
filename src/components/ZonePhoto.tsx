import type { GofaPhoto } from '@/data/gofa-photos'

// Phone width of the WebP copies made by scripts/photo-import/make-webp.mjs.
const PHONE_WIDTH = 480

// A Tourism Department photo, served as WebP at phone and full width with the
// original JPEG as the fallback. These are plain files, not next/image: the
// image optimizer under next start once left the Maze photo's request open in
// CI until the browser test gave up.
export function ZonePhoto({
  photo,
  alt,
  sizes,
  priority = false,
}: {
  photo: GofaPhoto
  alt: string
  sizes: string
  /** Only for the page's main photo: load it first instead of lazily. */
  priority?: boolean
}) {
  const base = photo.src.replace(/\.jpg$/, '')
  const phone = Math.min(PHONE_WIDTH, photo.width)
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={`${base}-${PHONE_WIDTH}.webp ${phone}w, ${base}.webp ${photo.width}w`}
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
        className="h-auto w-full"
      />
    </picture>
  )
}
