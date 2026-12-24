// Writes WebP copies beside each imported zone photo in public/photos/:
//   <id>-480.webp       480 px wide, for phones
//   <id>.webp           the photo's own width
//   <id>-card-400.webp  400 x 200, cut to the 2:1 frame of a place card
//   <id>-card.webp      the same frame at up to 720 x 360
//   <id>-thumb-160.webp, <id>-thumb-400.webp  square crops for the
//                       Gofa in pictures grid, small enough that a phone can
//                       show many at once inside the page size budget
// Place pages offer these through <picture> with srcset and sizes, and keep
// the JPEG as the fallback. The card copies keep the middle of the photo, so a
// tall photo (Dubdube waterfall) costs a phone card about 20 KB instead of
// 120 KB. Cards are small, so their copies use a lower quality. The JPEG stays the original that sha256 refers to.
// Run after import-zone-photos.mjs (it calls this itself). Safe to run again.
import { readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const PHONE_WIDTH = 480
export const CARD_PHONE_WIDTH = 400
export const CARD_WIDTH = 720
export const THUMB_SIZES = [160, 400]
const THUMB_QUALITY = 55
const QUALITY = 72
const CARD_QUALITY = 62

// A card is twice as wide as it is tall.
async function writeCard(jpg, out, width) {
  await sharp(jpg)
    .resize({ width, height: Math.round(width / 2), fit: 'cover', position: 'centre' })
    .webp({ quality: CARD_QUALITY })
    .toFile(out)
}

export async function makeWebp(photosDir = join(root, 'public', 'photos')) {
  let written = 0
  for (const place of readdirSync(photosDir)) {
    const dir = join(photosDir, place)
    if (!statSync(dir).isDirectory()) continue
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.jpg'))) {
      const jpg = join(dir, file)
      const base = jpg.slice(0, -'.jpg'.length)
      const { width } = await sharp(jpg).metadata()
      await sharp(jpg).webp({ quality: QUALITY }).toFile(base + '.webp')
      await sharp(jpg)
        .resize({ width: Math.min(PHONE_WIDTH, width) })
        .webp({ quality: QUALITY })
        .toFile(base + `-${PHONE_WIDTH}.webp`)
      await writeCard(jpg, base + `-card-${CARD_PHONE_WIDTH}.webp`, Math.min(CARD_PHONE_WIDTH, width))
      await writeCard(jpg, base + '-card.webp', Math.min(CARD_WIDTH, width))
      for (const size of THUMB_SIZES) {
        await sharp(jpg)
          .resize({ width: size, height: size, fit: 'cover', position: 'centre' })
          .webp({ quality: THUMB_QUALITY })
          .toFile(base + `-thumb-${size}.webp`)
      }
      written++
    }
  }
  return written
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`Wrote WebP copies for ${await makeWebp()} photos`)
}
