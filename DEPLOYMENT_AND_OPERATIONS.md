# VisitGofa.com — Production Deployment, Database, CMS Administration & Operations Guide

## 1. Platform Architecture Overview
- **Application**: Next.js 15 (App Router) + React 19 + TypeScript 5 + Tailwind CSS
- **CMS & Backend**: Payload CMS 3.0 running natively inside Next.js (12 Collections, 10 Public API Routes)
- **Database**: PostgreSQL 16 with **PostGIS** (`postgis`), **Trigram Search** (`pg_trgm`), and **Vector Embeddings** (`vector` / `pgvector`)
- **Localization**: Bilingual English (`/en`) and Amharic (`/am`) via `next-intl` (341 symmetric translation keys + Noto Sans Ethiopic typography)
- **Mapping & Trails**: MapLibre GL JS + OpenFreeMap + PostGIS nearest-neighbor search + GPX 1.1 route track exports
- **Grounded AI & Search**: Hybrid `pgvector` + `pg_trgm` Reciprocal Rank Fusion (RRF) indexing 43 verified Gofa Zone entities (86 localized EN/AM knowledge chunks) + 14-case anti-hallucination & prompt-injection benchmark suite

## 2. Local & Staging Installation Guide
1. Copy `.env.example` to `.env` and set secure values for `DATABASE_URI` and `PAYLOAD_SECRET`:
   ```bash
   cp .env.example .env
   openssl rand -hex 32
   ```
2. Start the PostgreSQL 16 + PostGIS + `pgvector` container:
   ```bash
   docker compose up -d
   ```
3. Install dependencies, seed the bilingual database, and run the deterministic QA verifier:
   ```bash
   pnpm install
   node scripts/verify-visitgofa-qa.mjs
   pnpm db:seed
   pnpm typecheck
   pnpm build
   pnpm start
   ```

## 3. Environment Variables Reference
| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URI` | Yes | PostgreSQL 16 connection URI (`postgresql://user:pass@host:5432/visitgofa`) |
| `PAYLOAD_SECRET` | Yes | 32-byte hex secret for Payload CMS JWTs, sessions, and IP rate-limit hashing |
| `NEXT_PUBLIC_SERVER_URL` | Yes | Canonical base URL (`https://visitgofa.com`) used for Schema.org JSON-LD, canonical links, and `sitemap.xml` |
| `NEXT_PUBLIC_MAP_STYLE_URL` | Optional | OpenFreeMap / PMTiles style URL (defaults to `https://tiles.openfreemap.org/styles/liberty`) |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Optional | Privacy-first Umami Analytics website UUID (degrades gracefully if unset) |
| `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Optional | HTTPS URL to Umami tracker script (`data-do-not-track="true"` enforced) |
| `CAL_DIY_BOOKING_WEBHOOK_URL` | Optional | Optional webhook URL for forwarding unconfirmed guide booking requests |
| `S3_BUCKET` / `S3_ENDPOINT` / `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Optional | Cloudflare R2 / S3-compatible media storage |

## 4. Database Initialization, Backup & Restoration Procedures
- **Initialization (`docker/init-db.sql`)**: Automatically enables `postgis`, `pg_trgm`, and `vector` extensions and creates the `gofa_knowledge_chunks` hybrid search table with GIN trigram and HNSW cosine similarity indexes.
- **Encrypted Daily Backup**:
  ```bash
  pg_dump --format=custom --no-owner --file="visitgofa-backup-$(date +%Y%m%d).dump" "$DATABASE_URI"
  ```
- **Safe Restoration (Isolated Target Database)**:
  ```bash
  pg_restore --clean --if-exists --no-owner --dbname="$TARGET_RESTORE_DATABASE_URI" visitgofa-backup-YYYYMMDD.dump
  ```

## 5. Self-Hostable Coolify & Docker Production Deployment
1. In Coolify (or any Docker VPS), select **Docker Compose** deployment pointing to `docker-compose.production.yml`.
2. Configure `POSTGRES_PASSWORD`, `DATABASE_URI`, `PAYLOAD_SECRET`, and `NEXT_PUBLIC_SERVER_URL` in Coolify's environment secrets panel.
3. Coolify checks `GET /api/health` (`http://127.0.0.1:3000/api/health`). A 200 shows the application process is serving requests. Use `GET /api/ready` separately for a bounded, read-only PostgreSQL and baseline CMS schema check. A 503 from readiness must not trigger a restart. Bilingual corpus checks belong in CI; neither endpoint proves that the live assistant can answer a question.
4. **Rollback Procedure**: In Coolify, select the previous verified image tag or extract the previous verified Google Drive sprint archive (`visitgofa-YYYY-MM-DD-sprint-HH00-*.zip`) and redeploy.

## 6. CMS Administration, Editorial Governance & RBAC Guide
- **Roles (`src/access/roles.ts`)**:
  - `admin`: Full access across all 12 collections, including user management and deletion rights.
  - `editor`: Editorial staff at the Gofa Zone Culture & Tourism Bureau; can create, review, approve, and publish destinations, itineraries, practical guides, stories, events, and directory listings, and review incoming `BusinessInquiries` and `GuideBookingRequests`.
  - `business_owner`: Can view and update only their own linked `Businesses` and assigned `BusinessInquiries`.
- **Data Integrity & Sample Record Policy**:
  - All 8 seeded businesses are tagged `recordType: 'sample_test_record'` and `verificationStatus: 'pending_review'`.
  - External WhatsApp, Telegram, and email handoff links remain disabled (`null`) until an administrator or editor sets `recordType: 'verified_partner'` and `verificationStatus: 'bureau_verified'`.
  - All guide and scout requests submitted via `POST /api/guides/book` default to `bookingStatus: 'unconfirmed_request'` (`isConfirmedBooking: false`) until matched by the Bureau desk in Sawla.
  - Every editorial mutation and seed sync can be audited in the immutable `AuditLogs` collection (`update: () => false`).

## 7. Pre-Launch & Owner Deployment Verification Checklist
- [x] `node scripts/verify-visitgofa-qa.mjs` passes all 6 offline quality gates (190 local imports, 341/341 EN/AM keys, 14/14 public page JSON-LD templates, 36-pair bilingual sitemap, 14 AI eval cases, 0 secrets).
- [ ] Run `pnpm install && pnpm typecheck && pnpm build` on a network-connected build host.
- [ ] Start the built image against a disposable staging database. Before seeding, confirm the database can enable `postgis`, `pg_trgm`, and `vector`; never point this check at production.
- [ ] In the running staging container, confirm `/en`, `/am`, and `/preview-showcase.html` return their expected content. Check that a directory or guide request works end to end only with a staging database and external handoffs disabled.
- [ ] Review the 14 flagged Amharic terms in `src/data/amharic-linguistic-review.ts` (`LR-01` through `LR-14`) with Gofa Zone Culture & Tourism Bureau and Oyda linguistic specialists.
- [ ] Verify live `GET /api/health` and `GET /api/chat?eval=true` after deploying to Coolify / production domain `https://visitgofa.com`.
