# VisitGofa.com — Production Deployment, Database, CMS Administration & Operations Guide

## 1. Platform Architecture Overview
- **Application**: Next.js 15 (App Router) + React 19 + TypeScript 5 + Tailwind CSS
- **CMS & Backend**: Payload CMS 3.0 running natively inside Next.js (12 Collections, 10 Public API Routes)
- **Database**: PostgreSQL 16 with **PostGIS** (`postgis`), **Trigram Search** (`pg_trgm`), and **Vector Embeddings** (`vector` / `pgvector`)
- English and Amharic routes use next-intl. Type is the Noto family for both scripts: Noto Serif Display and Noto Serif Ethiopic for headings, Noto Sans and Noto Sans Ethiopic for text, two weights each.
- MapLibre displays approximate area pins. Optional connections illustrate regions. GPX downloads stay disabled until both route and file are verified.
- The assistant selects local bilingual content by topic. The database supports vector and trigram indexes. A successful schema check alone says nothing about answer quality.

## 2. Private review on a clean runner

Use the locked dependencies with Node 20 and pnpm 9.12.0. See the [quality workflow](.github/workflows/quality.yml) for the PostgreSQL 18 and Chromium prerequisites. Run the following on a disposable runner without environment files, production credentials or external integrations. The browser installation and temporary directory follow the workflow's layout.

```bash
pnpm install --frozen-lockfile
node scripts/verify-visitgofa-qa.mjs
pnpm typecheck
CI=true bash scripts/ci/postgres18.sh
```

The script owns a temporary cluster on loopback port 55432 and serves the production build on 3100. Keep these ports free. Its exit trap removes the cluster and dumps. The independent PostgreSQL 16 workflow still checks the shipping baseline. Do not run the demo seed on an existing database.

## 3. Environment Variables Reference
| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URI` | Yes | PostgreSQL 16 connection URI (`postgresql://user:pass@host:5432/visitgofa`) |
| `PAYLOAD_SECRET` | Yes | 32-byte hex secret for Payload CMS JWTs, sessions, and IP rate-limit hashing |
| `NEXT_PUBLIC_SERVER_URL` | Yes | Serving origin. Set to loopback for private review. This value alone never enables indexing. |
| `NEXT_PUBLIC_VERIFIED_ORIGIN` | Leave unset for drafts | Only after independent confirmation of ownership and serving configuration, set to the exact same HTTPS origin as the server URL at build time. No credentials, path, trailing slash or custom port. Rebuild after changing either value. With both set, `robots.txt` allows crawling, the sitemap lists the guide pages and `/llms.txt` (a plain-text map of the English pages for AI assistants) is served; without them all three stay closed. |
| `NEXT_PUBLIC_MAP_STYLE_URL` | Optional | OpenFreeMap / PMTiles style URL (defaults to `https://tiles.openfreemap.org/styles/liberty`) |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Optional | Privacy-first Umami Analytics website UUID (degrades gracefully if unset) |
| `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Optional | HTTPS URL to Umami tracker script (`data-do-not-track="true"` enforced) |
| `CAL_DIY_BOOKING_WEBHOOK_URL` | Optional | Optional webhook URL for forwarding unconfirmed guide booking requests |
| `S3_BUCKET` / `S3_ENDPOINT` / `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Optional | Cloudflare R2 / S3-compatible media storage |

## 4. Migration and recovery rehearsal

The draft has no approval to deploy. Rehearse only with disposable data. Verify a candidate against its exact commit and review failed steps before proceeding.

1. Inventory the intended schema and migration ledger. The tested path starts with an empty PostgreSQL 18 database. Stop on unexpected objects or ledger drift. A fresh install does not validate upgrading an existing installation.
2. Apply `docker/init-db.sql` for PostGIS, pg_trgm, vector and the search and spatial tables. Verify the cluster data directory matches the one created by CI. Save the bootstrap state in a temporary custom-format dump. A custom dump does **not** provide encryption.
3. Run the checked-in Payload migration list with `NODE_ENV=production` and schema push disabled. [The migration check](scripts/ci/migrate.mjs) applies it twice, verifies one ledger entry per migration, exercises the extensions and checks all three indexes. The baseline is `20261212_100647_initial`. No automatic schema repair or forced reset is part of this procedure.
4. Start the production build privately. Require HTTP 200 for health and readiness and review both languages. Check stored references and audit rows before seeding. A failed write must leave no receipt, partial request or outside contact. During the outage, require health 200 and readiness 503. After recovery, recheck the original rows before running the synthetic seed twice.
5. After writes stop, save a second dump. [The restore check](scripts/ci/check-restore.sh) runs in the same network namespace as the recovered database. Restore each archive in a single transaction to its own newly created database with errors fatal. Never clean or drop the source database.
6. Verify extensions and indexes in both copies. The earlier copy must lack the Payload ledger and request tables. It represents the pre-install schema and cannot serve this application. Compare ordered row digests for the ledger, destination and translation records, inquiries, guide requests, requested languages and audits in the migrated copy. The fixture size permits full-table comparisons. No live recovery time or loss tolerance is inferred.

### Decision if a future release fails

Stop writes and isolate the failed candidate if migration, readiness, citation or receipt checks fail. Preserve evidence and any newer writes. For an application-only rollback, verify the last known good build can read and write the retained schema. If it cannot, recover the pre-change backup into a separate empty target, verify the previous schema and reconcile subsequent writes before considering any cutover. The initial migration's down function drops tables and is unsuitable for preserving records. Keep traffic off until readiness and bilingual smoke tests pass on the intended application and database pair. A first installation with no previous pair stays offline.

Before any separately authorized live release, identify an owner, a compatible previous build, an encrypted backup with tested access, retention and recovery objectives, and a plan for roles, grants and media. The disposable tests omit ownership and grants. They do not exercise production infrastructure, a traffic switch or a PostgreSQL major-version upgrade.

## 5. Self-Hostable Coolify & Docker Production Deployment
1. In Coolify (or any Docker VPS), select **Docker Compose** deployment pointing to `docker-compose.production.yml`.
2. Configure `POSTGRES_PASSWORD`, `DATABASE_URI`, `PAYLOAD_SECRET`, and `NEXT_PUBLIC_SERVER_URL` in Coolify's environment secrets panel.
3. Coolify checks `GET /api/health` (`http://127.0.0.1:3000/api/health`). A 200 shows the application process is serving requests. Use `GET /api/ready` separately for a bounded, read-only PostgreSQL and baseline CMS schema check. A 503 from readiness must not trigger a restart. Bilingual corpus checks belong in CI; neither endpoint proves that the live assistant can answer a question.
4. Follow the recovery decision in section 4. An archived source ZIP alone cannot restore database state.

## 6. CMS Administration, Editorial Governance & RBAC Guide
- **Roles (`src/access/roles.ts`)**:
  - `admin`: Full access across all 12 collections, including user management and deletion rights.
  - `editor`: Editorial staff at the Gofa Zone Culture & Tourism Bureau; can create, review, approve, and publish destinations, itineraries, practical guides, stories, events, and directory listings, and review incoming `BusinessInquiries` and `GuideBookingRequests`.
  - `business_owner`: Can view and update only their own linked `Businesses` and assigned `BusinessInquiries`.
- **Data Integrity & Sample Record Policy**:
  - All 8 seeded businesses are tagged `recordType: 'sample_test_record'` and `verificationStatus: 'pending_review'`.
  - External WhatsApp, Telegram, and email handoff links remain disabled (`null`) until an administrator or editor sets `recordType: 'verified_partner'` and `verificationStatus: 'bureau_verified'`.
  - All guide and scout requests submitted via `POST /api/guides/book` default to `bookingStatus: 'unconfirmed_request'` (`isConfirmedBooking: false`) and remain local demo records. There is no confirmed reservation or automatic handoff.
  - Every editorial mutation and seed sync can be audited in the immutable `AuditLogs` collection (`update: () => false`).

## 7. Review evidence and remaining checks

For each production release, follow [the release checklist](RELEASE_CHECKLIST.md). It ends with `scripts/release/post-deploy-check.mjs`, which confirms the key pages, the Vercel login and the no-indexing block.

See [the current handoff](PROGRESS.md) and [draft PR checks](https://github.com/yzlex03-ai/visitgofa/pull/1/checks) for the latest state. The static gates check wiring. Review runtime evidence in the PostgreSQL 18 job as well.

- [ ] Validate the final packaged container independently of the Next.js production build.
- [ ] Review the 14 flagged Amharic terms in `src/data/amharic-linguistic-review.ts` with local language specialists.
- [ ] Confirm visitor access, locations, dates and source permissions with local experts. Keep unresolved items out of route guidance. See [visitor sources](VISITOR_SOURCES.md).
- [ ] Review on physical devices and test native sharing without sending anything.
- [ ] Rehearse the intended hosting and recovery setup only under separate authorization. Keep deployment disabled on the draft.

## 8. News feeds

The News page (`/[locale]/news`) shows items written by editors in `src/data/gofa-news.ts`, then two automatic feeds. Both refresh at most every six hours and never break the page: if a source fails, that section is left out.

### YouTube (on by default, free)

- `src/lib/feeds/youtube.ts` reads each channel's public upload feed. No key is needed.
- `YOUTUBE_CHANNEL_IDS` lists the channels (comma-separated `UC…` ids). The default is the Gofa Zone Administration channel.
- With `YOUTUBE_API_KEY` (YouTube Data API v3, free quota) the handles in `YOUTUBE_CHANNEL_HANDLES`, for example `@gofaTv`, are turned into channel ids once a day.
- `src/lib/feeds/filter.ts` keeps only videos about places, culture or tourism, in English or Amharic, and drops topics such as disasters and funerals.
- Set `YOUTUBE_FEED_ENABLED=false` to switch it off.

### Facebook (off until tokens are added)

- `src/lib/feeds/facebook.ts` reads each page's own posts through Meta's Graph API.
- It runs only when `FACEBOOK_FEED_ENABLED=true` and at least one page token is set: `FB_PAGE_TOKEN_TOURISM`, `FB_PAGE_TOKEN_COMM`, `FB_PAGE_TOKEN_GOFATV`.
- A page admin creates a Meta developer app, grants `pages_show_list`, `pages_read_engagement` and `pages_read_user_engagement`, and makes a long-lived page token. The admin enters it in Vercel as a sensitive environment variable. Tokens are never stored in this repository or pasted in chat.
- The token is sent in a request header, so it does not appear in logged URLs. Only `facebook.com` permalinks are shown.
- Posts from Communication Affairs and Gofa TV pass through the same topic filter as YouTube.
