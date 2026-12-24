import satelliteDerived from '@/data/satellite-derived.json'

type Variant = { src: string; type: string; width: number; height: number; sha256: string }
const derived = satelliteDerived as Record<string, Variant[]>

// A satellite view: AVIF, then WebP, each at phone width (480 px) and full
// width (960 px), chosen by the browser from `sizes`. The image element keeps the
// audited 960 px WebP original (src/data/satellite-sources.json) as its src.
// The smaller copies come from scripts/satellite/derive-sizes.mjs.
export function SatelliteView({
  src,
  alt,
  width,
  height,
  sizes,
}: {
  src: string
  alt: string
  width: number
  height: number
  sizes: string
}) {
  const variants = derived[src] ?? []
  const srcSet = (type: string) =>
    [
      ...variants.filter((v) => v.type === type).map((v) => `${v.src} ${v.width}w`),
      ...(type === 'image/webp' ? [`${src} ${width}w`] : []),
    ].join(', ')

  return (
    <picture>
      {variants.length > 0 && <source type="image/avif" srcSet={srcSet('image/avif')} sizes={sizes} />}
      {variants.length > 0 && <source type="image/webp" srcSet={srcSet('image/webp')} sizes={sizes} />}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full"
      />
    </picture>
  )
}
