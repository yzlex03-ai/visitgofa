# VisitGofa engineering handoff

## Draft review · 16 December 2026

- **Active Execution Lock**: `IDLE`. Before editing, check [draft PR #1](https://github.com/yzlex03-ai/visitgofa/pull/1), the current head of `dot/staging-baseline`, pending jobs and other active work. The branch is excluded from deployment.
- **Previous checkpoint** — [Phase 3 at ab709fb](https://github.com/yzlex03-ai/visitgofa/actions/runs/49051329025). For any newer change, match [the checks](https://github.com/yzlex03-ai/visitgofa/pull/1/checks) to the exact commit before calling it verified.
- **Phase 4** — The original 14 cases passed even when the form's default duration added an irrelevant budget to unrelated questions. The suite now has 48 cases. The assistant requires topic evidence, handles missing information, labels estimates and sample listings, and explains the limits of demo guide requests. Answers come from the local corpus. No paid model is involved.
- **Phase 5** — Private production build reviewed on loopback. The [recovery plan](DEPLOYMENT_AND_OPERATIONS.md#4-migration-and-recovery-rehearsal) covers the initial migration, pre-change rollback rehearsal and migrated-data comparison. No public release or traffic switch.

### Public demo safeguards · 16 December 2026

The hosted demo is read-only unless the production-only VISITGOFA_DEMO_HOST matches VISITGOFA_DEMO_DATABASE_URI for the dedicated visitgofa_demo role on neondb with full TLS verification and a configured Payload secret. The hosted app never falls back to a shared DATABASE_URI. Leave previews disabled. On the opted-in production build, forms accept preset selections and bounded numbers, reject contact fields and free text, and use a fictional visitor. There is no delivery or booking. Private loopback tests retain their full form coverage.

On 16 December the VisitGofa Neon production schema received the checked-in 20261212_100647_initial up SQL and batch 1 ledger entry atomically after a snapshot. Verified 100 new tables, 69 enums, 131 foreign keys and no invalid indexes. No seed or schema push. The pre-install snapshot expires 19 December at 01:16 EAT. Keep the database intact for application rollback to the read-only b449035 deployment. Never apply the destructive down function. Check the production SHA, readiness, synthetic receipts and guide audit joins separately from CI.

### Cloud review evidence

| Check | Observed on the disposable build |
| --- | --- |
| Localized pages | English and Amharic home, map, six destination guides, three itineraries, four planner modes, directory inquiry and guide request |
| Chat | 20 cases passed via the evaluation endpoint. Six mobile POSTs and ten linked paths per language. Maze citation opened in the selected language. Simulated network failure cleared the previous answer. |
| Mobile review | Chromium at 360 and 390 CSS pixels. The answer heading clears the sticky navigation. An English and Amharic question about opening today returned uncertainty and a park guide. |
| Maps and sharing | Rendered fixture tiles, zoom and pin toggle. Simulated share, clipboard and cancellation. No live tile or native share claim from this run. |
| Data integrity | Two inquiries, two unconfirmed requests and two audits before seeding. Rejected writes and outage produced no false receipts or handoffs. Health stayed 200, readiness changed to 503 then returned to 200. |
| PostgreSQL 18 | Fresh bootstrap, repeat migration with schema push off, two seed passes and two isolated restores. The migrated copy matched seven tables. |

### Search metadata maintenance · 13 December 2026

The [previous green run](https://github.com/yzlex03-ai/visitgofa/actions/runs/49060329878) at `1065e51` still exposed 16 demo URLs and three scheduled events per locale. Two disposable production builds on loopback checked all 68 localized pages. Private mode returned noindex, no canonical or language links and an empty sitemap. With both origin settings set to the synthetic `https://visitgofa-release.test`, 52 guide URLs formed 26 bilingual pairs. All 16 demo pages kept forms and noindex. Both builds emitted zero business or scheduled-event entities. Mobile Chromium at 390 CSS pixels showed unconfirmed dates in each language. All 20 assistant cases passed.

Actions runs `scripts/ci/search-metadata.cjs` against the private server and checks synthetic release helpers in isolation. For the second build, see the environment table in the operations guide and use the reserved origin above for both settings, then run `node --import tsx scripts/ci/search-metadata.cjs --release-fixture` with Next bound to 127.0.0.1 port 3100. Keep verification unset for drafts. No real host or event schedule has been verified. Check the current head’s four jobs before further changes.

### Keyboard and mobile navigation · 13 December 2026

[All four jobs passed on 2c20277](https://github.com/yzlex03-ai/visitgofa/actions/runs/49091683559), including private metadata and zero published event fixtures after repeat seeding. At that checkpoint reaching the first homepage content link took 12 Tab presses in either language. Mobile navigation links were 16 CSS pixels tall.

On the follow-up loopback build, Tab → Enter → Tab reached a visible content link at 320, 390 and 1280 CSS pixels in English and Amharic. All nine mobile navigation links measured at least 44 pixels tall. The 320-pixel check used reduced motion. Chromium emulation does not establish physical device or screen reader behavior. Actions now checks the skip path and tap targets at 390 pixels before the map journey.

### Destination imagery · 13 December 2026

The [navigation checkpoint at 277f96a](https://github.com/yzlex03-ai/visitgofa/actions/runs/49092155791) passed all four jobs. The [source replay](VISITOR_SOURCES.md#source-replay-on-13-december-2026) then reproduced all five WebPs from two public Sentinel-2C scenes. The alternate overlapping windows for Sawla and Bulki did not match. Both language pages now use per-image catalog records. Lote remains unpictured and unpinned. This evidence covers imagery only.

At a 320 CSS pixel viewport with root text doubled, destination pages reached 440 pixels wide and the sticky header covered much of the screen. Long text now wraps and the header scrolls away below 360 pixels. All five captions and pages fit in both languages in Chromium emulation at 320 pixels with doubled text. The mobile checks compare the served file hash and visible credit to the source record.

Before editing again, confirm the current head’s four jobs. Keep live source replay separate from offline CI. Next check the planner and demo forms at enlarged text sizes. Keep local access, ground photography and GPX pending independent evidence.

### Map resilience · 14 December 2026

[All four checks passed at e3d5f0b](https://github.com/yzlex03-ai/visitgofa/actions/runs/49126405004). On that build a blocked style left a blank map and unavailable WebGL raised a page error. On the revised loopback production build, both simulated failures kept focus on the text picker and announced a localized status. The Maze guide opened in each language at 320 CSS pixels with doubled text. The fixture renderer painted pixels, zoomed and toggled pins both normally and with one tile returning 503. These checks run offline in CI.

A separate mobile Chromium check at 390 CSS pixels used the configured OpenFreeMap Liberty service. Both locales showed actual vector tiles, Latin-script labels and attribution to OpenFreeMap, OpenMapTiles and OpenStreetMap. Zoom requested levels 9 and 10, the service toggle restored eight pins and the Maze selection worked. This was emulation. Basemap translation, physical devices, field access and GPX remain unverified.

### Enlarged text · 14 December 2026

At 320 CSS pixels with 200% root text, the planner, practical and sample hotel pages reached widths of 472, 492 and 409 pixels in English and 414, 350 and 349 in Amharic. With narrower padding, wrapping and stacked totals, all four planner modes and both forms fit in both languages on loopback. The local receipt and error layout probes used simulated responses. The PostgreSQL 18 job checks reflow on actual synthetic submissions, rejections and outages before restoring the original mobile viewport.

[All four jobs passed at 760a862](https://github.com/yzlex03-ai/visitgofa/actions/runs/49164551560), including both languages, real synthetic receipts and failures, the stopped database, repeat seed and both restore rehearsals.

### Keyboard map selection · 14 December 2026

At that checkpoint pressing Enter on the Maze pin moved focus to the page body. MapLibre also assigned the button role to service links. Pin selection now updates the existing button. In both locales on loopback, Enter kept the visible focus ring on Maze and updated the detail heading and pressed state. Service pins retained link semantics. This passed with fixture tiles, a single 503 tile and a separate live Liberty check. No physical keyboard or screen reader was tested.

### Reduced motion and offscreen pins · 14 December 2026

[All four jobs passed at 704e1bf](https://github.com/yzlex03-ai/visitgofa/actions/runs/49165062207). In mobile Chromium with reduced motion, the picker and pin still animated. After selecting Maze, 12 of 13 Tab stops fell outside the map in each language. Both selection paths now respect the system preference. A focused pin comes into view without changing the selected guide or following a link.

The offline browser check at 390 CSS pixels pans the map, tabs through 13 pins and verifies each focused pin is visible and unobstructed with one tile unavailable. Forward and reverse traversal also passed at 320 and 1280 CSS pixels on loopback in both languages. A separate live Liberty check verified Latin-script labels, attribution, zoom levels 9 and 10, eight restored service links and focus moving to Melo Koza while Maze stayed selected. These are browser emulation results. Physical devices and assistive technology remain untested.

### Mobile map loading · 14 December 2026

[All four jobs passed at 070448f](https://github.com/yzlex03-ai/visitgofa/actions/runs/49204288632). On loopback at 320 × 640, both map pages transferred 396 KiB of encoded first-party JavaScript before the map was visible. Deferring MapLibre reduced that to 129 KiB until scroll. The total still reached 396 KiB after scrolling or with the map initially visible at 390 × 844. Home measured 105 KiB and the planner 129–130 KiB.

The browser fixture now also blocks the deferred script in both languages and checks status, focus, text selection and guide navigation. With a delayed script, Maze selected before load stayed centered after load. Separately, real Liberty tiles loaded in mobile Chromium emulation with Latin-script labels, attribution, zoom levels 9 and 10, service pin toggles and keyboard selection. No physical device check.

### Toba location and access · 14 December 2026

Four English and Amharic questions about Toba or Turmo initially returned no local citation. The assistant now points to the existing localized Melo Koza guide, identifies Toba Kebele and advises separate access, permit and guide checks. The [bureau's indexed article](https://setourismbureau.gov.et/toba-turmo-cave-twin-waterfall/) supports the location. The direct page returned HTTP 503 during review. Its sample itinerary does not establish current access, entrance coordinates, travel time or a GPX track. The guide copy and satellite records are unchanged.

All 26 cases passed through the loopback production API, including unrelated Lake Toba questions. Mobile Chromium passed seven chat submissions per language, localized citation navigation and simulated network failure.

### Amharic place names · 14 December 2026

[All four jobs passed at d2d0b3e](https://github.com/yzlex03-ai/visitgofa/actions/runs/49251811937). The assistant missed three citations and dropped the Sawla–Bulki route when questions used spellings from the sample directory. Matching now accepts both ቡልኪ and ቡልቂ, and both ሜሎ ኮዛ and መሎ ኮዛ. The visitor's wording and source names stay intact. The editorial choice of preferred spellings remains open.

The four new cases failed before the fix. On loopback, all 30 passed and the four spelling pairs produced identical answers and citation paths through the production API. Mobile Chromium checked seven English and nine Amharic submissions, including the Bulki guide and Melo Koza coffee story.

### Directory answers by town · 14 December 2026

[All four jobs passed at 3ecc997](https://github.com/yzlex03-ai/visitgofa/actions/runs/49252736405). A Bulki hotel question cited a Sawla sample and a Sawla guesthouse question cited a Bulki sample. The assistant now checks a recognized destination against the listing's own town as well as its service type. When no record matches, it explains the demo directory's limits without implying that no such service exists.

On loopback, 34 assistant evaluations and 20 mobile chat submissions passed. A separate local check covered 36 combinations of six destination names, three services (hotel, guesthouse, restaurant) and both languages. This does not verify real businesses or cover every place name.

### Directory questions with multiple stops · 14 December 2026

[All four checks passed at 5ce74a5](https://github.com/yzlex03-ai/visitgofa/actions/runs/49253607867). At that head, Jinka questions in both languages cited a Sawla hotel, a Sawla coffee-house query cited five unrelated listings and an Oyda coffee-house query returned the destination guide. The assistant now looks for the service within the relevant part of the question, asks which town when the choice is ambiguous and requires evidence for a town or area-wide search. A missing demo record says nothing about actual availability.

On a private production build, 34 evaluations, 24 directory API cases and 22 mobile Chromium submissions passed. Tests check exact citations, sample and price disclosures, no unrelated budget, both directions of travel and the Oyda sample link. A separate local check covered 64 place, service and language combinations. The rules cover tested phrasings, not arbitrary itineraries. No live business lookup or physical device was used.

### Assistant keyboard navigation · 14 December 2026

[All four jobs passed at ed4885c](https://github.com/yzlex03-ai/visitgofa/actions/runs/49317979882). On both 320-pixel assistant pages, submitting by keyboard moved focus to the document body when the button became disabled. A keyboard submission now focuses the answer heading if the visitor stayed on the button. Moving back to the question while a reply is pending preserves focus there.

In Chromium mobile emulation, the no-match response cleared previous links, the heading stayed visible below the header, and reverse Tab navigation returned to the form. Delaying the real loopback request let the check verify that pressing Enter twice issued only one request. Both languages passed. Physical keyboards and screen readers remain untested.

### Assistant and Search tabs · 15 December 2026

[All four jobs passed at b2606ad](https://github.com/yzlex03-ai/visitgofa/actions/runs/49319192482). The homepage starter questions opened Assistant correctly but both tabs were in the Tab sequence, arrows did nothing and the group name stayed in English. The [W3C tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) now uses automatic activation with one tab stop, arrow wrapping, Home and End, localized names and linked panels. Search links name their source. The UI omits internal ranking scores. The question URL still opens Assistant. WebSite markup no longer describes it as a SearchAction.

On loopback in both languages, a non-default homepage question opened in Assistant. A held response from the production API left Search focused with its query, scroll and 18 Sawla results unchanged. Switching back showed the completed answer. Chromium checks covered 320, 390 and 1280 CSS pixels, including reduced motion and focus below the sticky header. The corpus had 44 unique titles per language and all 29 distinct paths per language returned localized pages. Both private and synthetic release metadata passed. No physical device or screen-reader test.

### Enlarged text and guide search · 15 December 2026

[All four jobs passed at c643552](https://github.com/yzlex03-ai/visitgofa/actions/runs/49393900553). At 320 CSS pixels with 200% text, Search needed 382 pixels in English and 324 in Amharic. The tabs now wrap, the grids can shrink and nested card padding leaves space for results and estimates. Both modes fit the viewport in the loopback check.

The search corpus skipped destination story paragraphs. Searching for Turmo or ቱርሞ now finds the existing Melo Koza guide without modifying its access warnings. In both languages, Space on the business filter removed the guide and showed a localized empty state with count zero. Enter on All restored it with the same query. Focus stayed on each chosen filter. This is browser evidence only.

### Search results for prices and contacts · 15 December 2026

[All four jobs passed at fe472e2](https://github.com/yzlex03-ai/visitgofa/actions/runs/49394996366). On that build the first result for a Sawla hotel phone number was a Bulki guesthouse. A hotel price query ranked an itinerary first in both languages. Search now shares the Assistant's town and service checks for directory lookups, omits sample price bands and explains unverified contacts, availability and trip estimates.

The loopback production API and mobile Chromium agreed on the Sawla hotel, guide, operator and 4×4 samples. Jinka hotel and 4×4 requests returned no matches. Both languages passed at 320 CSS pixels with 200% text, including the budget and sourced Turmo guide controls. The API also found each of the eight records by its localized name. No business details were independently verified.

Generic lodging searches previously ranked a trail first. The checks cover Sawla and Bulki separately and both samples together for Gofa.

### Cultural notes in Search and chat · 15 December 2026

[All four jobs passed at 63cb9cb](https://github.com/yzlex03-ai/visitgofa/actions/runs/49453465246). On that build, asking when the market was in Sawla returned the town guide. Neither language found the Gofa coffee and honey tasting, and both cited Gazze Maskala for a Meskel question about Addis Ababa.

On loopback, all 40 evaluations passed. Search found the three notes and each localized title. The chat API cited the matching note for each local question and declined the unrelated celebration. In mobile Chromium, following links from chat and Search focused the matching article and showed the date warning below the header in both languages. No schedule, venue or access was verified.

### Practical guide citations · 15 December 2026

[All four jobs passed at f20801d](https://github.com/yzlex03-ai/visitgofa/actions/runs/49505532395). On that build the Telebirr link opened the top of the practical page. At 390 × 844 CSS pixels the English heading started 5,371 pixels down and the Amharic heading 4,467 pixels down. Shared keywords also ranked etiquette first for Telebirr in English, and the ብር inside ቴሌብር triggered unrelated itineraries.

The six guides now have individual targets and topic keywords. In mobile Chromium on loopback, chat and Search focused the payment and packing guides with their headings visible. Both languages passed the six target checks, ATM and Telebirr searches, topic filters and checklist state checks. This verifies navigation only. Payment availability remains unconfirmed.

### Seasonal and transport citations · 15 December 2026

[All four jobs passed at b6d3fd7](https://github.com/yzlex03-ai/visitgofa/actions/runs/49507169449). On that build, rainy-season questions could return the dry season. Searching for Jinka put Arba Minch first. A chat link to Jinka opened the top of the planner, with the heading more than 7,600 pixels down in both languages.

Chat and Search now link directly to three seasonal guides and three transport options in each language. In mobile Chromium emulation at 390 × 844 on loopback, the linked cards received focus with the heading and caution visible. The 48-case suite and bilingual HTTP checks cover seasonal questions, transport options and unsupported requests. Exact guide titles take priority over topic matches, including the Sawla town guide. Current weather, road access, operator availability and festival dates remain unverified.

### Text guides on the map · 15 December 2026

[All four jobs passed at 481744e](https://github.com/yzlex03-ai/visitgofa/actions/runs/49573557251). With a blocked style or unavailable WebGL, the map kept the text guides, but Search opened the page 2,724 pixels above the Sawla and Bulki heading in English and 2,549 in Amharic.

In mobile Chromium emulation at 390 × 844 on loopback, the same Search link now lands with the heading about 185 pixels from the top. All four text targets received focus with a visible route and GPX caution in both simulated failure modes and both languages. Fixture pixels, zoom, pin toggles and the single-tile failure test passed. These checks do not verify any physical route or establish access.

One loopback run failed the Amharic Assistant tab visibility assertion after Shift+Tab during a held reply. Six isolated repeats per language kept keyboard focus and the outline visible. The cause is unresolved. Keep the assertion and capture tab bounds, scroll position and active element if it recurs.

### Language changes on linked guides · 15 December 2026

[All four jobs passed at b244ea4](https://github.com/yzlex03-ai/visitgofa/actions/runs/49575914772). Switching languages then dropped the selected section in six of six mobile checks. Opening a map guide directly could also scroll through the map, start the renderer and leave the heading 339 pixels above the viewport when a blocked style collapsed the map.

The language switch now keeps an existing section on the map, planner and practical pages. Direct map links skip the animated scroll through the renderer. On loopback, the Sawla and Bulki, Jinka and Telebirr headings stayed visible with focus in both directions at 390 × 844. The renderer stayed deferred on the direct map link.

### Assistant keyboard focus during scrolling · 16 December 2026

[All four jobs passed at 08f55bf](https://github.com/yzlex03-ai/visitgofa/actions/runs/49577927450). In both languages, Page Down followed quickly by Shift+Tab could leave the focused tab above the viewport. A frame trace on the 320 × 640 Amharic page showed the top of the tab at −240 pixels after scrolling stopped. At 640 × 360 with doubled text, the header also covered the tab. The original intermittent failure lacked a trace, so its exact cause remains unknown.

The Assistant now checks the focused tab after scrolling settles and cancels the correction on new input. The site header scrolls away on screens shorter than 30rem. On a private production build in Chromium mobile emulation, the same 50 checks across eight viewport sizes and both languages went from 18 passing to 50 passing. The keyboard skip link and nine navigation targets passed at 640 × 360 and 390 × 844. CI now checks Page Down during a held reply, enlarged text in landscape and focus geometry on failure. This covers browser keyboard behavior only.

### Demo form keyboard access · 16 December 2026

[All four jobs passed at 1f5ec3b](https://github.com/yzlex03-ai/visitgofa/actions/runs/49648259671). With doubled text at 640 × 360, the planner kept all 19 controls in view in each language. Nine of the 44 business and guide form checks left part of the focused field below the screen. The guide notes field extended about 100 pixels below it. Some fields also had transparent outlines.

Both forms now share the Assistant's focus handling and show a two-pixel outline. Before entering synthetic visitor data, the browser test checks all eight inquiry controls and 14 guide controls per language in Tab order. On loopback, all 44 focus, outline and label checks passed. The usual receipt, audit and outage tests still follow in Actions.

Match the four jobs to the draft head before editing. Monitor the original intermittent Assistant check. Next review keyboard navigation after client-side form validation errors in both languages, including field associations and whether focus reaches the first invalid input. Use synthetic data only and keep external handoffs disabled.

### Form validation focus · 16 December 2026

The inquiry and guide forms previously left keyboard focus on the submit button after a rejected validation request, and the inline messages were not programmatically associated with their fields. Both forms now focus the first invalid control, keep a visible keyboard outline and link every returned field error with `aria-describedby`. Amharic shows a localized field instruction instead of exposing English validator text. Number-field errors are also rendered and associated if the server returns them.

On a private production build, mobile Chromium submitted each blank form over real loopback HTTP in both languages. All four responses were 400 `VALIDATION_ERROR` responses with no receipt reference. Focus moved to the first invalid field, Tab reached the next invalid field, and all 16 expected field/message associations passed without page errors. Static bilingual checks, TypeScript and the production build passed. This is DOM and browser-keyboard evidence, not a screen-reader or physical-device test. The PostgreSQL 18 Actions job repeats this check before its synthetic receipt, rejected-write, audit and outage tests.

### Payload image derivatives · 16 December 2026

The media collection requested thumbnail, card and hero sizes, but Payload started with no configured image processor and warned that resizing would not run. `sharp` is now a locked direct runtime dependency and is passed to the Payload root configuration. The existing static satellite WebPs and their provenance are unchanged.

The migrated PostgreSQL 16 CMS check now creates one generated 2200 × 1300 PNG, uploads it through Payload, requires 480 × 320, 960 × 640 and 1920 × 1080 derivative metadata, then deletes the synthetic media record. A disposable local transform produced all three sizes, TypeScript passed and the optimized production build loaded the configuration without the former warning. Match the four Actions jobs to the exact draft head before treating the database-backed upload as verified. This does not test production storage, S3, real editorial uploads or image permission.

### Media write access · 16 December 2026

Public media reads are intentional, but the collection previously relied on Payload's default authenticated access for create, update and delete. That let any signed-in role, including a business owner, attempt changes to the shared media library without document ownership. Media creation and updates now require an editor or admin, and deletion requires an admin.

The disposable PostgreSQL 16 CMS check creates synthetic admin, editor and business-owner accounts. It requires unauthenticated and business-owner uploads to fail, creates the derivative-tested image as an editor, keeps the file publicly readable, rejects a business-owner update and editor deletion, then deletes it as an admin and removes the synthetic users. Static security checks, TypeScript and the optimized production build passed locally. Match Actions to the exact head before treating the database-backed role checks as verified. No production account, media or storage service is involved.

### Category write access · 16 December 2026

Categories are public bilingual taxonomy records, but their collection previously omitted create, update and delete rules. Payload therefore used its authenticated-user defaults and let a signed-in business owner attempt changes to shared navigation and classification data. Category creation and updates now require an editor or admin, and deletion requires an admin. Public reads remain unchanged.

The disposable PostgreSQL 16 CMS check rejects unauthenticated and business-owner category creation, creates and localizes one category as an editor, confirms both locales through public access, rejects a business-owner update and editor deletion, then deletes the record as an admin. The static security gate now requires every collection to declare create, update and delete access explicitly so a future collection cannot silently inherit permissive write defaults.

### User account role access · 16 December 2026

Authenticated users may update their own profile, but the role field previously inherited that collection-level permission. A business owner could therefore attempt to promote their own account. The role field is now admin-controlled for both creation and updates. Admins and editors retain account-list access for editorial workflows; a business owner can read only their own account record.

The disposable PostgreSQL 16 CMS check updates a business-owner display name, attempts self-promotion, confirms the stored role remains `business_owner`, and requires that the account can list only itself. It also proves that an admin can change and restore the role. Authentication passwords, production accounts and live data are not used.

### Open work

Keep the draft private and unmerged. Continue with evidence-based maintenance after checking CI. All current collections declare create, update and delete access explicitly; preserve the intentional public-read rules, admin-controlled account roles and static regressions. The form alert and focused field have the intended DOM semantics, but screen-reader behavior remains unverified. Next review owner-scoped business relationship fields and account deletion side effects with disposable records. Confirm local terminology, event dates, ground imagery permissions and site access independently. Only five locations have credited satellite views. Lote remains unpinned. GPX stays disabled. See [visitor sources](VISITOR_SOURCES.md) and the [remaining release checks](DEPLOYMENT_AND_OPERATIONS.md#7-review-evidence-and-remaining-checks).

## Historical November archive

The following entries describe a previous archive. They do not establish current visitor facts, release health or permission to deploy.

- **Latest Verified Archive**: `visitgofa-2026-11-30-sprint-0000-m10-ready.zip` (90 files, verified via `unzip -t` and 6 automated quality gates in `scripts/verify-visitgofa-qa.mjs`)

## 2. Milestone Completion Matrix
- [x] **Milestone 1**: Repository Bootstrap, Next.js 15 App Router, TypeScript Strict Config, Tailwind CSS & PostGIS Database Schema (`docker/init-db.sql`).
- [x] **Milestone 2**: Payload CMS 3.0 Core Collections (`Users`, `Media`, `Categories`, `Destinations`, `Stories`, `Events`), RBAC (`src/access/roles.ts`), and Seed Data (`src/seed/seed-gofa.ts`).
- [x] **Milestone 3**: Bilingual Routing (`next-intl` EN/AM), Navigation Header/Footer, Homepage Hero, Interactive Woreda & Destination Explorer, Destination Directory & Detail Pages, Cultural Heritage Stories & Events Pages.
- [x] **Milestone 4**: Interactive MapLibre GL Explorer (`GofaMapExplorer.tsx`), Trekking & Eco-Trails (`gofa-trails.ts`, `/api/trails`, GPX Export `/api/trails?slug=...&format=gpx`), Schema.org JSON-LD (`src/lib/schema-org.ts`), and Canonical SEO Helpers.
- [x] **Milestone 5**: Local Business Directory & Service Ecosystem (`Businesses.ts`, `BusinessInquiries.ts`, `/directory`, `/directory/[slug]`, `/api/businesses`, `BusinessInquiryForm.tsx`) — *Closed 2026-11-25 18:00 EAT (`visitgofa-2026-11-25-sprint-1800-m5qa.zip`, ID `1ogrp24WzpgqZNEg3a69IZlddWrlWZhBw`)*.
- [x] **Milestone 6**: Interactive Itinerary Builder, Trip Planner & Cost Estimator (`Itineraries.ts`, `/plan`, `/plan/[slug]`, `GofaItineraryBuilder.tsx`, `/api/itineraries`, transparent ETB/USD estimator `1 USD = 125.00 ETB`) — *Closed 2026-11-26 18:00 EAT (`visitgofa-2026-11-26-sprint-1800-m6qa.zip`, ID `1QonhxHkhU1MVg6B3goJ_16lBLeVcez7i`)*.
- [x] **Milestone 7**: Grounded Bilingual RAG & AI Travel Assistant (`docker/init-db.sql` `pgvector` + `pg_trgm`, `src/lib/rag.ts`, `/api/chat`, `/api/search`, `GofaAiAssistant.tsx`, `/assistant`, `src/data/ai-eval-dataset.ts`) — *Closed 2026-11-27 18:00 EAT (`visitgofa-2026-11-27-sprint-1800-m7qa.zip`, ID `1kaIMIhgQHZ1tyfUmviZovXzx5hQEfG1R`)*.
- [x] **Milestone 8**: Editorial Governance, Immutable Audit Logging & Practical Traveler Logistics Hub (`AuditLogs.ts`, `PracticalGuides.ts`, `src/data/gofa-practical.ts`, `/api/practical`, `/practical`, `PracticalLogisticsExplorer.tsx`, `FAQPage` JSON-LD, 12-entry Amharic linguistic review & 12-case AI benchmark) — *Closed 2026-11-28 18:00 EAT (`visitgofa-2026-11-28-sprint-1800-m8qa.zip`, ID `1RAS5OybPQRlO8GRDAHbAtuV-UMwuXoJ7`)*.
- [x] **Milestone 9 & Bonus Milestone 10**: Production Hardening, Coolify/Docker Deployment Config, Healthchecks, Privacy-Respecting Analytics, Unconfirmed Accredited Guide & Scout Booking Flow (`GuideBookingRequests.ts`, `/api/guides/book`, `/api/health`, `GuideBookingRequestForm.tsx`, `UmamiAnalytics.tsx`, `DEPLOYMENT_AND_OPERATIONS.md`, `public/preview-showcase.html`, PostGIS spatial POI cache + sample unconfirmed booking seed in `seed-gofa.ts`, 14-entry Amharic review, 14-case AI eval suite) — *Closed 2026-11-30 00:30 EAT (`visitgofa-2026-11-30-sprint-0000-m10-ready.zip`, status: `READY FOR OWNER DEPLOYMENT`)*.

## 3. Recent Sprint Execution Log
- **2026-11-29 00:00 EAT — Sprint A (`vg-2026-11-29-sprint-0000-m9ab`)**:
  - Completed `M9-A & M9-B`: Created `src/collections/GuideBookingRequests.ts` (strictly enforcing `bookingStatus: 'unconfirmed_request'` and `isConfirmedBooking: false` on public submissions), `src/app/api/guides/book/route.ts` (`GET/POST /api/guides/book`), `src/app/api/health/route.ts` (`GET /api/health`), `Dockerfile`, `docker-compose.production.yml`, and updated `src/collections/AuditLogs.ts` and `src/payload.config.ts` (12 collections).
  - Archive: `visitgofa-2026-11-29-sprint-0000-m9ab.zip` (Drive ID: `14Cs8rnnPX_A0q-FFCTv5GNqzJOqG8KMj`, 86 files, 209,204 bytes, SHA-256 `2d986aa2f2f00f519d89a960aa8868bbabec8cfec83072bb9c9ace0ebc38c49c`).
- **2026-11-29 06:00 EAT — Sprint B (`vg-2026-11-29-sprint-0600-m9c`)**:
  - Completed `M9-C`: Created `src/components/GuideBookingRequestForm.tsx` (embedded in `src/app/[locale]/practical/page.tsx` at `#guide-booking-section` and cross-linked from `src/app/[locale]/directory/page.tsx`) and `src/components/UmamiAnalytics.tsx` (wired into `src/app/[locale]/layout.tsx`), and expanded `messages/en.json` and `messages/am.json` symmetrically to **341/341** translation keys (**432** verified TS/TSX translation call sites).
  - Archive: `visitgofa-2026-11-29-sprint-0600-m9c.zip` (88 files, 216,000 bytes, SHA-256 `7cdb7aaf04fd0d1c7756be42083bf9ab4886c9ba0488a56b07da8b4019e15c8d`).
- **2026-11-29 12:00 EAT — Sprint C (`vg-2026-11-29-sprint-1200-m9d`)**:
  - Completed `M9-D`: Updated `next.config.mjs` with production HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`) and low-bandwidth Ethiopian 3G/4G caching headers (`Cache-Control` on `/api/trails/:slug/gpx`); expanded `src/lib/rag.ts` guide/scout booking keywords & synonyms; expanded `src/data/amharic-linguistic-review.ts` to **14 entries** (`LR-13-UNCONFIRMED-GUIDE-BOOKING-DISCLAIMER`, `LR-14-FOUR-LANGUAGE-INTERPRETATION-LABELS`); and expanded `src/data/ai-eval-dataset.ts` to **14 benchmark cases** (`eval-13-accredited-guide-booking-unconfirmed-en`, `eval-14-maze-wildlife-scout-registration-am`).
- **2026-11-29 18:00 EAT — Sprint D (`vg-2026-11-29-sprint-1800-m9m10-ready`)**:
  - Completed `M9-E & M10-Final`: Created `DEPLOYMENT_AND_OPERATIONS.md` and `public/preview-showcase.html`, upgraded `scripts/verify-visitgofa-qa.mjs`, and verified 100% pass across all 6 quality gates across 90 files.
- **2026-11-30 00:00 EAT — Sprint A (`vg-2026-11-30-sprint-0000-m10-ready`)**:
  - Completed final backend & database seeding alignment for Milestone 10 (`M10-Seed & PostGIS Cache`): Added `uq_gofa_knowledge_chunks_slug_locale` unique constraint and `gofa_spatial_poi_cache` (`GEOMETRY(Point, 4326)` + GiST index `idx_gofa_spatial_poi_cache_geom_gist`) to `docker/init-db.sql`; expanded `src/seed/seed-gofa.ts` (Steps 8 & 9) to seed a clearly labeled sample unconfirmed guide/scout booking request (`VG-GUIDE-SAMPLE-001`, `bookingStatus: 'unconfirmed_request'`, `isConfirmedBooking: false`) with an immutable `guide_booking_submitted` audit log entry and verify the 86-chunk bilingual RAG corpus during seed execution; re-verified all 6 QA gates across 90 files and packaged `visitgofa-2026-11-30-sprint-0000-m10-ready.zip` (`READY FOR OWNER DEPLOYMENT`).
