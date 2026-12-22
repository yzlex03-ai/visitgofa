# VisitGofa — instructions for coding agents

VisitGofa is a bilingual (English and Amharic) travel guide to Gofa Zone, southern Ethiopia, built with Next.js, TypeScript, Payload CMS on Neon Postgres, and deployed on Vercel. The owner is nati (GitHub `yzlex03-ai`). Read this file before changing anything.

## Branches, PRs and releases

- Work on a new branch from `dot/staging-baseline` and open a PR against `dot/staging-baseline`. One change per PR.
- Never merge a PR, deploy to production, change Vercel or Neon settings, write to the Neon database, buy a domain, remove the Vercel login or allow search indexing without nati's explicit yes for that one step.
- `main` and the Vercel production deployment lag behind staging on purpose. Production deploys are made by commit SHA, by nati.
- Before calling a change verified, match the CI checks to the exact commit. All four jobs in `.github/workflows/quality.yml` must pass.
- Never apply the destructive `down` function of a migration. Schema changes go in a new, reversible migration in `src/migrations`.

## Checks to run before pushing

```bash
node scripts/verify-visitgofa-qa.mjs   # imports, JSON, bilingual key parity, SEO, security
node scripts/ci/copy-check.mjs         # banned marketing words, placeholders, alt text
node scripts/ci/tokens-check.mjs       # cloth palette tokens and WCAG AA contrast
pnpm typecheck && pnpm build           # needs dependencies installed
```

## Content rules

- Every English string in `messages/en.json` has an Amharic one in `messages/am.json` with the same key. New Amharic text needs a fluent human review before launch; say so in the PR.
- Plain, specific copy. No stock tourism words ("hidden gem", "breathtaking", "vibrant", "authentic") and no engineering terms in visitor-facing text. `copy-check.mjs` enforces most of this.
- Facts carry a source and a review date. If something is unknown, leave the field out and add it to the place's `toConfirm` list. Never invent prices, phone numbers, opening hours, distances or dates.
- Stories or events without a source stay hidden (`hiddenUntilConfirmed: true`) until the zone office confirms them.
- Photos: real, licensed or authorized photos only, credited with photographer, place and date. No AI-generated images of people or places. Posts and photos from the Gofa Zone Communication Office's pages may be used with credit and a source link.
- No fictional businesses, reviews or visitors on public pages.

## Design rules

- Colours come only from `src/styles/tokens.json` (the Gofa cloth: white, green and red). Red is for the stripe and dates, not body text.
- Type is the Noto family: Noto Serif Display and Noto Serif Ethiopic for headings, Noto Sans and Noto Sans Ethiopic for text.
- Keep tap targets at 44 px or more, keep the skip link and keyboard access working, and respect reduced motion.
- No gradients, glass effects, decorative animation or placeholder images.

## Privacy and performance

- The public site stores no visitor data. Contact happens through links that open the visitor's own WhatsApp, Telegram, phone or email.
- Many visitors use Android phones on slow, expensive mobile data. Keep each content page under about 150 KB of JavaScript and 500 KB in total on first load; load the map and video only when the visitor asks for them.
- Secrets live in Vercel environment variables, entered by nati. Never commit or print them.

## Where things are

- Public pages: `src/app/[locale]/…`; components: `src/components`; guide content today: `src/data/*.ts` (moving into Payload later).
- Search: `src/lib/rag.ts` builds the bilingual corpus and `searchGofaKnowledge`; the page is `src/app/[locale]/search/page.tsx`.
- Operations, environment variables and recovery: `DEPLOYMENT_AND_OPERATIONS.md`. Change history: `PROGRESS.md` and Git.
