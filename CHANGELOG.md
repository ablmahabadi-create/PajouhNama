# CHANGELOG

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
