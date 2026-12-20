#!/usr/bin/env node
// Design token check. Runs without dependencies.
//
// 1. The CSS variables in src/app/globals.css match src/styles/tokens.json.
// 2. Every text and background pair the site uses meets WCAG AA (4.5:1).
// 3. No hex colour is written into src/ code: map pins, routes and the rest
//    take their colours from tokens.json through src/lib/cloth-colours.ts.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/styles/tokens.json'), 'utf8'))
const css = fs.readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8')
const value = (name) => {
  const token = tokens.color[name]
  if (!token) throw new Error(`Unknown token ${name}`)
  return token.$value.toLowerCase()
}

const errors = []

// CSS variable -> token it must equal.
const cssVars = {
  '--gofa-paper': 'cloth-white',
  '--gofa-ink': 'ink',
  '--gofa-emerald': 'cloth-green',
  '--gofa-forest': 'cloth-green-deep',
  '--gofa-terracotta': 'cloth-red-deep',
  '--gofa-hair': 'line',
  '--gofa-stripe': 'cloth-red',
}
for (const [variable, token] of Object.entries(cssVars)) {
  const match = css.match(new RegExp(`${variable}:\\s*(#[0-9a-fA-F]{6})`))
  if (!match) errors.push(`${variable} missing from globals.css`)
  else if (match[1].toLowerCase() !== value(token)) {
    errors.push(`${variable} is ${match[1]} but tokens.json ${token} is ${value(token)}`)
  }
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// Text colours on the two page backgrounds, and white text on filled buttons.
const textTokens = ['ink', 'ink-soft', 'cloth-green', 'cloth-green-deep', 'cloth-red-deep', 'cloth-red-darker']
const pairs = []
for (const text of textTokens) {
  for (const bg of ['cloth-white', 'mist']) pairs.push([value(text), value(bg), `${text} on ${bg}`])
}
for (const bg of ['cloth-green', 'cloth-green-deep', 'cloth-red-deep']) {
  pairs.push(['#ffffff', value(bg), `white on ${bg}`])
}
for (const [fg, bg, label] of pairs) {
  const ratio = contrast(fg, bg)
  if (ratio < 4.5) errors.push(`${label} is ${ratio.toFixed(2)}:1, below 4.5:1`)
}

// 3. Hard-coded hex colours in src/ (TypeScript and TSX only; CSS is check 1).
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return walk(full)
    return /\.(ts|tsx)$/.test(entry.name) ? [full] : []
  })
}
let scanned = 0
for (const file of walk(path.join(ROOT, 'src'))) {
  scanned++
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, i) => {
    for (const m of line.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
      errors.push(`${path.relative(ROOT, file)}:${i + 1} hard-codes ${m[0]}; use a token from src/lib/cloth-colours.ts`)
    }
  })
}

if (errors.length) {
  for (const e of errors) console.error(`FAIL [tokens]: ${e}`)
  process.exit(1)
}
console.log(`PASS [tokens]: CSS variables match tokens.json; ${pairs.length} text and background pairs meet WCAG AA; no hard-coded hex colours in ${scanned} source files.`)
