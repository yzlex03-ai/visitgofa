// Writes two WebP copies beside each imported zone photo in public/photos/:
//   <id>-480.webp  480 px wide, for phones
//   <id>.webp      the photo's own width
// Place pages offer these through <picture> with srcset and sizes, and keep
// the JPEG as the fallback. The JPEG stays the original that sha256 refers to.
// Run after import-zone-photos.mjs (it calls this itself). Safe to run again.
import { readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const PHONE_WIDTH = 480
const QUALITY = 72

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
      written++
    }
  }
  return written
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`Wrote WebP copies for ${await makeWebp()} photos`)
}
