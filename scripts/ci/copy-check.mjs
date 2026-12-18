#!/usr/bin/env node
// Visitor copy check. Runs without dependencies.
//
// Fails when interface text in messages/*.json uses banned marketing words or
// internal jargon, when any interface text holds placeholders, or when an
// image tag has no alt attribute. Guide data in src/data is reported as a
// warning only, until those records have been rewritten and reviewed.
//
// Amharic is checked for placeholders only. Banned Amharic phrases should be
// added by a fluent editor.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

// Generic marketing words. Replace each with a fact a visitor can check.
const BANNED_WORDS = [
  'authentic',
  'beyond the crowds',
  'breathtaking',
  'frontier',
  'hidden gem',
  'must-see',
  'nestled',
  'off the beaten path',
  'paradise',
  'pristine',
  'tapestry',
  'testament',
  'unforgettable',
  'unparalleled',
  'untamed',
  'vibrant',
  'world-class',
]

// Internal terms that mean nothing to a visitor.
const JARGON = ['RAG', 'Grounded', 'Portal Sources', 'Unified Search', 'Logistics Hub']

// Signs of unfinished templates.
const PLACEHOLDERS = [/\{\{/, /\}\}/, /\blorem\b/i, /\bTODO\b/, /\bTBD\b/, /\$0(?![\d.,])/, /\b0\/5\b/]

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const wordRe = (w) => new RegExp(`(^|[^\\p{L}])${escape(w)}(?=$|[^\\p{L}])`, 'iu')
const jargonRe = (w) => new RegExp(`(^|[^\\p{L}])${escape(w)}(?=$|[^\\p{L}])`, 'u')

function* strings(value, keyPath = []) {
  if (typeof value === 'string') yield [keyPath.join('.'), value]
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) yield* strings(v, [...keyPath, k])
  }
}

function walk(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, exts, out)
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(full)
  }
  return out
}

const errors = []
const warnings = []
const rel = (f) => path.relative(ROOT, f)

// 1. Interface text in both languages.
for (const locale of ['en', 'am']) {
  const file = path.join(ROOT, 'messages', `${locale}.json`)
  const messages = JSON.parse(fs.readFileSync(file, 'utf8'))
  for (const [key, text] of strings(messages)) {
    for (const re of PLACEHOLDERS) {
      if (re.test(text)) errors.push(`${rel(file)} ${key}: placeholder ${re} in "${text}"`)
    }
    if (locale !== 'en') continue
    for (const w of BANNED_WORDS) {
      if (wordRe(w).test(text)) errors.push(`${rel(file)} ${key}: banned word "${w}" in "${text}"`)
    }
    for (const w of JARGON) {
      if (jargonRe(w).test(text)) errors.push(`${rel(file)} ${key}: internal term "${w}" in "${text}"`)
    }
  }
}

// 2. Guide data: warnings only, so existing records can be rewritten in turn.
const dataFiles = walk(path.join(ROOT, 'src/data'), ['.ts'])
for (const file of dataFiles) {
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, i) => {
    const en = line.match(/\ben:\s*['"`](.*)['"`]/)
    if (!en) return
    for (const w of BANNED_WORDS) {
      if (wordRe(w).test(en[1])) warnings.push(`${rel(file)}:${i + 1}: "${w}"`)
    }
  })
}

// 3. Every <img> and next/image <Image> carries an alt attribute.
const tsxFiles = walk(path.join(ROOT, 'src'), ['.tsx'])
for (const file of tsxFiles) {
  const source = fs.readFileSync(file, 'utf8')
  for (const match of source.matchAll(/<(img|Image)\b([^>]*?)\/?>/gs)) {
    if (!/\balt\s*=/.test(match[2])) {
      const line = source.slice(0, match.index).split('\n').length
      errors.push(`${rel(file)}:${line}: <${match[1]}> has no alt attribute`)
    }
  }
}

for (const w of warnings) console.warn(`WARN [copy]: ${w}`)
if (errors.length) {
  for (const e of errors) console.error(`FAIL [copy]: ${e}`)
  console.error(`\n${errors.length} copy problem(s). See the banned-word list in scripts/ci/copy-check.mjs.`)
  process.exit(1)
}
console.log(
  `PASS [copy]: interface text in English and Amharic has no banned words, internal terms or placeholders; ` +
    `${tsxFiles.length} TSX files checked for alt text; ${warnings.length} guide-data warning(s).`,
)
