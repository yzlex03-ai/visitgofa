# VisitGofa.com

Modern bilingual (English & Amharic) tourism and destination-discovery platform for **Gofa Zone, South Ethiopia Regional State** (administrative capital: **Sawla**).

## Completed Milestones
- **Milestone 1 (Phase 1 — Foundation & Design System):** Next.js App Router + Payload CMS v3 + PostgreSQL/PostGIS Docker setup + Tailwind Gofa Highland design tokens + `next-intl` (`/en` & `/am`).
- **Milestone 2 (Phase 2 — Public Tourism Website):** Full bilingual public landing page, sticky navigation & footer, 5 tourism experience category pages, all-destinations directory, and rich individual destination detail pages.
- **Milestone 3 (Phase 3 — Tourism Content & Editorial CMS):** Payload CMS v3 collections (`Destinations`, `Stories`, `Events`, `Media`, `Categories`, `Users`) with RBAC workflows, Schema.org JSON-LD helpers, bilingual Stories and Events pages, and `pnpm db:seed`.
- **Milestone 4 (Phase 4 — Interactive Maps & Destination Exploration):** Interactive MapLibre GL JS + OpenFreeMap terrain explorer (`/[locale]/map`), category & elevation band filters, PostGIS / geodesic nearby-attractions API (`/api/nearby`), 4 mapped Gofa Zone trekking & 4x4 overland corridors, and GPX 1.1 route download endpoint (`/api/trails/[slug]/gpx`).

## Quick Start (Local Development)
```bash
# 1. Copy environment variables
cp .env.example .env

# 2. Start PostgreSQL + PostGIS locally via Docker
docker compose up -d

# 3. Install dependencies, seed bilingual Gofa Zone data, and start dev server
pnpm install
pnpm db:seed
pnpm dev
```

## Key Routes
- English Home: `http://localhost:3000/en`
- Amharic Home: `http://localhost:3000/am`
- Interactive Map Explorer: `http://localhost:3000/en/map`
- PostGIS Nearby API: `http://localhost:3000/api/nearby?lat=6.2994&lng=36.8852&radiusKm=75`
- GPX Trail Export API: `http://localhost:3000/api/trails/sawla-to-bulki-cloud-ridge-corridor/gpx`
- All Destinations: `http://localhost:3000/en/destinations`
- Editorial Stories: `http://localhost:3000/en/stories`
- Cultural Festivals & Markets: `http://localhost:3000/en/events`
- Payload Admin Panel: `http://localhost:3000/admin`
