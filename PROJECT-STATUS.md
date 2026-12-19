# PROJECT STATUS — PajouhNama Frontend v3

Date: 2026-12-18
Delivery branch: `arena/5f17119c-pajouhnama`
Base: `5dba98c12770752d5f82e695c92b165979152b01`
Target: Next.js App Router + React 19 + TypeScript strict, Persian/English, Jalali date picker.

## Current phase

Integration and verification of the v3 refresh. The active application uses `src/app/[locale]/`; the former vanilla/offline files are reference material, not replacement routes.

## Implemented in this working tree

- Localized home, catalog, search, detail, compare, workspace and planner routes.
- Bilingual catalog/search, Jalali/Gregorian date helpers, shared Jalali date pickers and ICS export.
- Persistent local workspace state for saved items, compare, folders, notes, planner tasks, saved searches and settings.
- Public information/form routes, localized metadata, canonical/hreflang policy, robots, sitemap and legacy hash-link bridge.
- Responsive/light-dark styling, accessibility semantics and browser test utilities.
- Vitest, Playwright, smoke, link-check, screenshot, browser-resolution, CI and source-ZIP scripts.

## Verified checkpoints

- `npm run build`: passed; 76 static pages generated without the earlier autoprefixer warnings.
- Vitest: **6 files / 41 tests passed**.
- Playwright production run: **10/10 tests passed**.
- Browser smoke: **PASS**.
- Internal-link crawl: **274 unique paths checked; no broken links**.
- Final local Lighthouse `/fa` run: performance 90, accessibility 100, best-practices 100, SEO 58. This is one local demo run, not a before/after or deployed-site benchmark.

See `TEST-REPORT.md` and `PERFORMANCE-REPORT.md` for commands, environment and limitations.

## Open / not complete

- The complete TEST-01–TEST-68 acceptance matrix has not been executed end to end; do not interpret the passing suites as full contract certification.
- Firefox/WebKit, full manual keyboard/screen-reader review, all dark-mode pages, all internal buttons, concurrent-session migration, quota/corrupt-storage scenarios and every performance/SEO acceptance case remain not run or only partially covered.
- Backend, real authentication, admin/editorial workflows, live data ingestion and real notifications are deferred by the frontend-only scope.
- The first two GitHub Actions runs failed in the production-server phase; the dev webServer had overwritten `.next`. CI now rebuilds production after E2E and uses a separate production port. A later run passed smoke/link checks but exposed an ignored `coverage` route in the clean-checkout ZIP; that is fixed and the clean-checkout package passes. Remote CI status is tracked on PR #1.
- `npm audit` is not clean: remaining advisories affect the pinned Next.js/next-intl/Zod and Vitest toolchain. Next.js was upgraded within the 15.x line and Playwright was updated, but full major-version migrations were not undertaken in this frontend refresh; review these advisories before public deployment.
- The source ZIP has been generated, extracted, installed, built and browser-tested; the actual GitHub Actions run and complete acceptance matrix remain open.

## Next exact step

Commit and push this branch, open a pull request to `main` (the user explicitly requested the changes be placed on GitHub/main), merge it if repository permissions allow, and check the resulting CI run.
