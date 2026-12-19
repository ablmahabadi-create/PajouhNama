# CHANGELOG

## v3.0 continuation 6 — 2026-12-19

- Theme: a pre-paint inline script in the root layout applies the persisted `pn2:state` theme before the first paint, mirroring `applyTheme()`; dark users no longer see a light flash on fresh loads (P2-12).
- Acceptance: `tests/e2e/acceptance.spec.ts` ran to completion on the production server — TEST-51..TEST-58 and TEST-68 all PASS, full e2e 21/21, smoke PASS.
- Tests hardened: TEST-53 drives the theme control until `html[data-theme]` matches and waits for the persisted theme before each snapshot; TEST-58 waits for a stable button count before measuring and clicking (all ~69 seeded buttons, CI previously clicked 33); smoke waits for client-rendered needs/archive results; Chromium launches with `--no-sandbox --disable-dev-shm-usage --disable-gpu` (P2-13).
- The `frontend-v3` CI failure on `main` (`5516b2d`/`f477a97`) came from the TEST-53/TEST-58 hydration races above; this release fixes the root causes and re-runs CI.

## v3.0 continuation 5 — 2026-12-19

- GitHub Pages: added a static export (`npm run build:pages`, base path `/PajouhNama`, `scripts/build-pages.mjs`), a local preview server (`scripts/preview-pages.mjs`) and `.github/workflows/deploy-pages.yml` that publishes `out/` to `gh-pages` on every push to `main`.
- Static hosting: search, compare, planner and folders now read URL filters in the browser; catalog detail routes have `generateStaticParams`; folder detail uses `/folders?folder=<id>`; base-path handling added for images, fonts, form actions, link sharing and the legacy hash bridge; `robots.txt`/`sitemap.xml` are forced static; removed request-header use from the root layout.
- Tests: Playwright 12/12 and smoke pass on both the Node server and the static export; added browser tests for TEST-08 and TEST-16 (both PASS).
- Verified `deploy-pages` and `frontend-v3` workflows succeeded on `main`; the live GitHub Pages URL serves the v3 app (checked in a real browser: root redirect, search results, detail page, font, RTL/LTR, no overflow or page errors).

## v3.0 continuation 4 — 2026-12-19

- Re-ran the browser suites on a working local Chromium: Playwright 10/10, smoke PASS, 274-link crawl PASS, 16 screenshots and a fresh Lighthouse `/fa` JSON.
- Playwright: corrected the English planner expectation to the Gregorian date shown in the English task list (`2026/03/21` for input `1405/01/01`) and added a stored-`dueDate` check.
- Docs: recorded the browser setup and actual results in `TEST-REPORT.md`, `PERFORMANCE-REPORT.md`, `PROJECT-STATUS.md` and `REQUIREMENTS-MATRIX.md`.

## v3.0 continuation 3 — 2026-12-19

- Notifications deduplicate by opportunity, type and title (TEST-25, TEST-44).
- Tests: multiple filters/removal, URL round-trip, folder lifecycle, two/three-item compare and differences-only, programme children and previous rounds (65 unit/component tests, 8 files).

## v3.0 continuation 2 — 2026-12-19

- Search: cancelled and suspended calls are excluded from the open collection (TEST-26).
- Workspace/detail: per-opportunity document checklist with local persistence (TEST-40); pre-registration warning (TEST-22); previous/new deadline and change values (TEST-23/24); Share button.
- Money: unknown amount status is never shown as zero (TEST-33); Rial/Toman and cross-currency rules covered by tests (TEST-18/19).
- Tests: official-ID ranking, folder/folder-membership, money formatting and checklist tests; 57 unit tests across 7 files.

## v3.0 continuation — 2026-12-19

- Search: close-topic variants (`nearMatches`) shown in a separate block; optional `expand=1` query expansion; saved searches keep the flag.
- Search: reversed deadline ranges show an error and are no longer applied silently.
- Planner: the shared date picker defaults to Jalali in both locales; Gregorian stays an explicit in-picker choice.
- Calendar: every event is reachable through a 10-per-page list; added a Today button.
- Tests: near-topic/expansion, reversed range, corrupt local storage and idempotent legacy migration (46 unit tests); documentation updated.

## v3.0 working tree — 2026-12-18

- Migrated the active frontend to localized Next.js App Router routes.
- Added typed catalog/search/date/domain modules and bilingual fixtures.
- Added workspace persistence, compare, planner, calendar/ICS and public forms.
- Added metadata, SEO policy, responsive/theme styling and accessibility checks.
- Added Vitest, Playwright, smoke, link-check, screenshot, browser resolver, CI and source-ZIP tooling.
- Preserved legacy source as inactive reference material; old routes are not active replacements.

Verification details and unfinished acceptance cases are recorded in `TEST-REPORT.md` and `PROJECT-STATUS.md`.
