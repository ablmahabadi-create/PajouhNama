# PROJECT STATUS — PajouhNama Frontend v2.0

## Current phase
PHASE 2 — FOUNDATION (complete) → next: PHASE 3 — DESIGN SYSTEM

## Phase 1 (done, pushed to main `ac60250`)
- `FEATURE-AUDIT.md`, `REQUIREMENTS-MATRIX.md` written from full review of baseline source and master prompt.

## Phase 2 — Foundation (this commit)
- `src/config.js` — feature flags (`FEATURES.admin=false`, `legacyEditor=false`), limits, currency catalog.
- `src/core/date.js` — test clock (`pn2:clock` / `globalThis.__PN_TEST_CLOCK__`), Jalali↔Gregorian conversion, month grid, formatting, ICS builder.
- `src/core/money.js` — amounts, ranges, unknown/zero/not-applicable, currency formatting, program budget separation, comparable amount (no FX).
- `src/core/normalize.js` — Persian/Arabic/English normalization, tokenizing, safe URL, slug, Levenshtein.
- `src/core/validate.js` — email, URL, ISO date, numbers in Persian/English digits, ranges, CSV safety.
- `src/core/store.js` — versioned storage adapter (`pn2:state`), memory fallback, legacy `pn-*` migration, reactive `update()`, personal state model.
- `src/core/i18n.js` — `t()` with fa/en locale files, `bi()`, `num()`.
- `src/core/router.js` — hash routes `#/{fa|en}/…`, query serialization, language switch that keeps route and query.
- `src/core/dom.js` — escaping, icons, accessible modal with focus trap/restore, toast/live region, confirm dialog, downloads, copy.
- `src/data/` — catalogs (30 opportunity types, 16 support types, applicant/career/role/collab/language/research-type/status catalogs, 10 goals), 18 countries, discipline hierarchy, 23 fictional organizations, 24 candidate sources, 3 programmes, bilingual lexicon, 91 normalized records (77 opportunities incl. republished sample, 8 needs, 6 archive; 31 Iran-sponsored + 60 international; 6 source patterns).
- `src/services/` — data services (Promise API + mock delay/error), bilingual search engine (exact ID/title/keyword/content/near, lexicon, suggestions, 10 sort modes, dedupe republished records), filter registry (all §15 groups, OR-in-group/AND-across, amount/deadline helpers), personal service (saved, folders, notes, checklist, compare, saved searches & alerts, notifications with dedupe, tasks, reminders, profile, follows, history, reports, suggestions, drafts, demo session, export/reset), rule-based eligibility simulator (evidence + reasons, never guarantees), recommendation service with reasons, share/export/ICS helpers.
- Added `public/assets/ui-icons.js` (extra local icons).

## Verified
- `node` smoke of data (91 records load, derived statuses), search (TEST-01/02/03/04 pass in node), personal/eligibility/calendar/recommendation services run without errors.

## Next phase (3 — DESIGN SYSTEM)
- CSS tokens + light/dark + components + responsive + RTL/LTR.
- New app shell (`index.html`, `src/main.js`), header/footer/mobile nav, route renderer, page modules.
- Locale dictionaries (`src/locales/fa.js`, `en.js`) for all UI strings; script to verify parity.
- Preserve baseline admin code under `src/legacy/` with `FEATURES.admin=false`.

## Open decisions
- Semantic search and live source ingestion are intentionally deferred (documented later).
- Browser (Chromium) is not available in this VM; UI/visual tests will be recorded as Not Run honestly.
