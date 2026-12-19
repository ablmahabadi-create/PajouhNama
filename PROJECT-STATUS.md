# PROJECT STATUS — PajouhNama Frontend v3

Date: 2026-12-19
Delivery branch: `freebuff/75648c20e3d045d3a3f239c1` (committed to `main` as asked)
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

- 2026-12-19 (third batch): notification deduplication plus filter, URL round-trip, folder lifecycle, compare component and programme/round tests. `npm run lint`, `npm run typecheck`, `npm run build` (76 pages) and Vitest **8 files / 65 tests** passed; production HTML checks confirmed the detail language link and programme links.
- 2026-12-19 (second batch): fixed cancelled calls in open results, added the per-opportunity document checklist, pre-registration warning, extension history details, Share button and unknown-amount guard. `npm run lint`, `npm run typecheck`, `npm run build` (76 pages) and Vitest **7 files / 57 tests** passed; production HTML checks passed.
- 2026-12-19 (first batch): `npm run lint`, `npm run typecheck` and `npm run build` (76 static pages) passed; Vitest **6 files / 46 tests passed**.
- 2026-12-19: production HTML checks passed for close topics/expansion on `/fa/search`, the reversed-range alert and the `/en/calendar` pager/Today controls.
- 2026-12-19: Playwright could not start in this sandbox (packaged Chromium protocol mismatch; downloaded Chromium lacks system libraries and there is no root). The 10/10 Playwright run, smoke PASS and 274-link crawl below are from the earlier 2026-12-18 environment and were **not** re-run after today's changes.
- `npm run build`: passed; 76 static pages generated without the earlier autoprefixer warnings.
- Vitest: **6 files / 41 tests passed** (previous run).
- Playwright production run: **10/10 tests passed** (previous run).
- Browser smoke: **PASS** (previous run).
- Internal-link crawl: **274 unique paths checked; no broken links** (previous run).
- Final local Lighthouse `/fa` run: performance 90, accessibility 100, best-practices 100, SEO 58 (previous run). This is one local demo run, not a before/after or deployed-site benchmark.

See `TEST-REPORT.md` and `PERFORMANCE-REPORT.md` for commands, environment and limitations.

## Open / not complete

- The complete TEST-01–TEST-68 acceptance matrix has not been executed end to end; do not interpret the passing suites as full contract certification. TEST-02, TEST-03, TEST-05, TEST-06, TEST-07, TEST-11, TEST-12, TEST-13, TEST-14, TEST-15, TEST-18, TEST-19, TEST-22, TEST-24, TEST-25, TEST-26, TEST-33, TEST-36, TEST-37, TEST-40, TEST-44 and TEST-49 are now PASS (unit/component/rendered HTML); TEST-23, TEST-62 and TEST-65 stay PARTIAL. Browser-only cases (TEST-08, TEST-16, TEST-51, TEST-52, TEST-53, TEST-56, TEST-57, TEST-58, TEST-68) need a working Chromium.
- Firefox/WebKit, full manual keyboard/screen-reader review, all dark-mode pages, all internal buttons, concurrent-session migration, quota/corrupt-storage scenarios and every performance/SEO acceptance case remain not run or only partially covered.
- Backend, real authentication, admin/editorial workflows, live data ingestion and real notifications are deferred by the frontend-only scope.
- The first two GitHub Actions runs failed in the production-server phase; the dev webServer had overwritten `.next`. CI now rebuilds production after E2E and uses a separate production port. A later run passed smoke/link checks but exposed an ignored `coverage` route in the clean-checkout ZIP; that is fixed and the clean-checkout package passes. Remote CI status is tracked on PR #1.
- `npm audit` is not clean: remaining advisories affect the pinned Next.js/next-intl/Zod and Vitest toolchain. Next.js was upgraded within the 15.x line and Playwright was updated, but full major-version migrations were not undertaken in this frontend refresh; review these advisories before public deployment.
- The source ZIP has been generated, extracted, installed, built and browser-tested; the actual GitHub Actions run and complete acceptance matrix remain open.

## Next exact step

Run `npm run test:e2e` and `npm run smoke` on a machine with a working Chromium to confirm the updated planner (Jalali-first picker), calendar pager and search close-topics flows, then check the GitHub Actions run on `main`. Continue the remaining TEST-05–TEST-68 PARTIAL/NOT RUN cases.
