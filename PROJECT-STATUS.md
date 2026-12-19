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

## Verified checkpoints

- 2026-12-19 (acceptance completed, this session): the `frontend-v3` CI run on `main` (`5516b2d`/`f477a97`) failed in `npm run test:e2e` with two real findings: TEST-53 snapshotted pages before the persisted theme was applied (hydration race) and TEST-58 counted search-result buttons before the client-side URL filters rendered (33 of ~69 buttons clicked, no failures or errors). Root causes fixed: a pre-paint inline theme script in `src/app/layout.tsx` (mirrors `applyTheme()`, removes the dark-mode light flash), hydration-safe `setThemeViaUi` in TEST-53, stable-button-count waits in TEST-58, result waits in smoke, and hardened Chromium launch flags. Full e2e **21/21** (acceptance 9/9: TEST-51..TEST-58 and TEST-68 PASS; workflows 12/12) on the production server `next start` 127.0.0.1:3000; smoke PASS; lint, typecheck and 65 unit tests PASS; production build PASS.
- 2026-12-19 (latest, this session): hydration-mismatch fix in `src/components/site-shell.tsx` (lang/dir only written when different) and `src/components/workspace-provider.tsx` (data-theme/colorScheme only written when different; skip adding color-scheme style when already light); added favicon `src/app/icon.svg`; added `tests/e2e/acceptance.spec.ts` covering TEST-51..TEST-58 and TEST-68. TEST-51 (keyboard-only search/filter/detail) PASS and TEST-52 (dialog focus management) PASS in Playwright (dev server on 127.0.0.1:3000). Lint and typecheck pass; static export build (`npm run build:pages`) succeeds. Commit `5516b2d` pushed to `main`; `deploy-pages` workflow succeeded and https://ablmahabadi-create.github.io/PajouhNama/ serves the updated build (HTTP 200, last-modified 2026-12-19 09:40:25 UTC). TEST-53..TEST-58 and TEST-68 automated tests exist but were not run to completion in this session (TEST-53 was started, then interrupted); the `frontend-v3` CI run on `main` is still in progress. `REQUIREMENTS-MATRIX.md` updated with TEST-51/TEST-52 PASS and the rest left PARTIAL with notes.
- 2026-12-19 (live GitHub Pages): `deploy-pages` and `frontend-v3` succeeded on `main`; https://ablmahabadi-create.github.io/PajouhNama/ now serves the Next.js v3 app (root redirects to `/fa`; live browser check passed for search, detail, font, direction, overflow and errors).
- 2026-12-19 (GitHub Pages deployment): added a static-export build (`npm run build:pages`, base path `/PajouhNama`), client-side URL filters for search, compare, planner and folders, static params for all catalog detail routes, `scripts/preview-pages.mjs` and `.github/workflows/deploy-pages.yml` (pushes `out/` to `gh-pages` on every push to `main`). Verified: `npm run build:pages` produced 424 HTML files; Playwright **12/12**, smoke PASS and the `/PajouhNama/` → `/fa` redirect on the static preview; normal `npm run build` (76 static pages), Playwright **12/12** and smoke PASS on the Node server. Added browser tests for TEST-08 (Back keeps filters and scroll position) and TEST-16 (mobile compare, 390×844). Lint, typecheck and 65 unit tests pass.
- 2026-12-19 (browser run): Playwright **10/10 passed** (54.4s), smoke **PASS**, internal-link crawl **274 paths checked, no broken links**, 16 review screenshots refreshed and a new local Lighthouse run on `/fa` (performance 84, accessibility 100, best-practices 96, SEO 58; JSON in `docs/lighthouse-fa.json`). All browser commands ran against the production `next start` server on port 3000 with Playwright 1.66.1 + Chromium 161, using locally extracted system libraries and a local fontconfig file (no root). The English planner test now expects the stored day `2026-03-21` in the Gregorian task list and also checks `pn2:state.personal.tasks`. Details are in `TEST-REPORT.md`.
- 2026-12-19 (third batch): notification deduplication plus filter, URL round-trip, folder lifecycle, compare component and programme/round tests. `npm run lint`, `npm run typecheck`, `npm run build` (76 pages) and Vitest **8 files / 65 tests** passed; production HTML checks confirmed the detail language link and programme links.
- 2026-12-19 (second batch): fixed cancelled calls in open results, added the per-opportunity document checklist, pre-registration warning, extension history details, Share button and unknown-amount guard. `npm run lint`, `npm run typecheck`, `npm run build` (76 pages) and Vitest **7 files / 57 tests** passed; production HTML checks passed.
- 2026-12-19 (first batch): `npm run lint`, `npm run typecheck` and `npm run build` (76 static pages) passed; Vitest **6 files / 46 tests passed**.
- 2026-12-19: production HTML checks passed for close topics/expansion on `/fa/search`, the reversed-range alert and the `/en/calendar` pager/Today controls.
- `npm run build`: passed; 76 static pages generated without the earlier autoprefixer warnings.
- Vitest: **8 files / 65 tests passed** (latest run 2026-12-19).
- Playwright production run: **10/10 tests passed** (2026-12-19, after the browser setup; earlier 10/10 run 2026-12-18).
- Browser smoke: **PASS** (2026-12-19 and earlier 2026-12-18).
- Internal-link crawl: **274 unique paths checked; no broken links** (2026-12-19 and earlier 2026-12-18).
- Local Lighthouse `/fa` runs: performance 84, accessibility 100, best-practices 96, SEO 58 (2026-12-19, sandbox headless); earlier run 90/100/100/58 (2026-12-18). One local demo run each, not a before/after or deployed-site benchmark.

See `TEST-REPORT.md` and `PERFORMANCE-REPORT.md` for commands, environment and limitations.

## Open / not complete

- The complete TEST-01–TEST-68 acceptance matrix has not been executed end to end; do not interpret the passing suites as full contract certification. TEST-51, TEST-52 and TEST-53..TEST-58 plus TEST-68 are now PASS (Playwright, full acceptance run 2026-12-19 on the production server); TEST-02, TEST-03, TEST-05, TEST-06, TEST-07, TEST-11..TEST-16, TEST-18, TEST-19, TEST-22, TEST-24, TEST-25, TEST-26, TEST-33, TEST-36, TEST-37, TEST-40, TEST-41, TEST-44..TEST-46 and TEST-49 are PASS (unit/component/rendered HTML/browser). TEST-04, TEST-09, TEST-17, TEST-20, TEST-23, TEST-30, TEST-32, TEST-34, TEST-38, TEST-39, TEST-42, TEST-43, TEST-47, TEST-48, TEST-50 and TEST-61..TEST-67 stay PARTIAL; TEST-21, TEST-27, TEST-28, TEST-29, TEST-31, TEST-35 and TEST-60 remain NOT RUN.
- Firefox/WebKit, full manual keyboard/screen-reader review, all dark-mode pages, all internal buttons, concurrent-session migration, quota/corrupt-storage scenarios and every performance/SEO acceptance case remain not run or only partially covered.
- Backend, real authentication, admin/editorial workflows, live data ingestion and real notifications are deferred by the frontend-only scope.
- The first two GitHub Actions runs failed in the production-server phase; the dev webServer had overwritten `.next`. CI now rebuilds production after E2E and uses a separate production port. A later run passed smoke/link checks but exposed an ignored `coverage` route in the clean-checkout ZIP; that is fixed and the clean-checkout package passes. Remote CI status is tracked on PR #1.
- `npm audit` is not clean: remaining advisories affect the pinned Next.js/next-intl/Zod and Vitest toolchain. Next.js was upgraded within the 15.x line and Playwright was updated, but full major-version migrations were not undertaken in this frontend refresh; review these advisories before public deployment.
- The source ZIP has been generated, extracted, installed, built and browser-tested; the latest `frontend-v3` GitHub Actions run on `main` succeeded (lint, typecheck, unit tests, build, Playwright, production smoke, link crawl, source ZIP). The complete acceptance matrix remains open.

## Next exact step

1. Push this slice to `main` and confirm the `frontend-v3` CI run goes green (the previous failure was the TEST-53/TEST-58 race fixed here) and `deploy-pages` refreshes the live site; then record the CI evidence in `TEST-REPORT.md`/`REQUIREMENTS-MATRIX.md` (TEST-61).
2. Add tests for the remaining NOT RUN cases: TEST-21/TEST-64 (exact-time/timezone deadlines), TEST-27/TEST-35 (reminder stop after cancellation, duplicate reposts), TEST-28/TEST-29 (source-down and broken-link states), TEST-31 (unknown eligibility condition), TEST-60 (final ZIP extraction and execution).
3. Continue the PARTIAL cases: TEST-62 (quota, rollback, concurrent sessions), TEST-63 (full picker matrix), TEST-65 (DST/exact-time zones), TEST-66 (308, no-JS, full SEO cases), TEST-67 (comparable performance baseline).
