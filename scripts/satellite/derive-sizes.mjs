// Writes smaller copies of the five satellite views for phones and newer
// browsers, and records them in src/data/satellite-derived.json:
//   <name>-480.webp, <name>-480.avif   480 x 270, for phones
//   <name>.avif                        960 x 540, same size as the original
// The 960 px WebP in public/destinations stays the audited original that
// src/data/satellite-sources.json and scripts/verify-satellite-sources.py
// check. These copies are made only from it, and their SHA-256 values are
// checked by verify-visitgofa-qa.mjs and the browser tests. Safe to run again.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const sources = JSON.parse(readFileSync(join(root, 'src/data/satellite-sources.json'), 'utf8'))
const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')

const out = {}
for (const src of Object.keys(sources).sort()) {
  const original = join(root, 'public', src)
  const base = src.replace(/\.webp$/, '')
  const variants = [
    { src: `${base}-480.avif`, type: 'image/avif', width: 480, make: (s) => s.resize({ width: 480 }).avif({ quality: 50, effort: 6 }) },
    { src: `${base}.avif`, type: 'image/avif', width: 960, make: (s) => s.avif({ quality: 50, effort: 6 }) },
    { src: `${base}-480.webp`, type: 'image/webp', width: 480, make: (s) => s.resize({ width: 480 }).webp({ quality: 75 }) },
  ]
  out[src] = []
  for (const v of variants) {
    const file = join(root, 'public', v.src)
    await v.make(sharp(original)).toFile(file)
    const { width, height } = await sharp(file).metadata()
    out[src].push({ src: v.src, type: v.type, width, height, sha256: sha256(file) })
  }
}
writeFileSync(join(root, 'src/data/satellite-derived.json'), JSON.stringify(out, null, 2) + '\n')
console.log(`Wrote ${Object.values(out).flat().length} copies of ${Object.keys(out).length} satellite views`)
