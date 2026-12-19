# CHANGELOG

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
