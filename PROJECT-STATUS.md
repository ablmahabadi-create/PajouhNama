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

- The complete TEST-01–TEST-68 acceptance matrix has not been executed end to end; do not interpret the passing suites as full contract certification. TEST-02, TEST-03, TEST-05, TEST-06, TEST-07, TEST-11, TEST-12, TEST-13, TEST-14, TEST-15, TEST-18, TEST-19, TEST-22, TEST-24, TEST-25, TEST-26, TEST-33, TEST-36, TEST-37, TEST-40, TEST-44 and TEST-49 are now PASS (unit/component/rendered HTML); TEST-23, TEST-62 and TEST-65 stay PARTIAL. Browser-only cases TEST-51 and TEST-52 are now PASS (Playwright, this session). TEST-53..TEST-58 and TEST-68 now have automated tests in `tests/e2e/acceptance.spec.ts` but were not run to completion in this session (TEST-53 started then interrupted); TEST-54, TEST-55, TEST-56, TEST-57, TEST-58 and TEST-68 remain PARTIAL pending a full run. Playwright 12/12 and smoke still pass in Chromium (Node server and static export).
- Firefox/WebKit, full manual keyboard/screen-reader review, all dark-mode pages, all internal buttons, concurrent-session migration, quota/corrupt-storage scenarios and every performance/SEO acceptance case remain not run or only partially covered.
- Backend, real authentication, admin/editorial workflows, live data ingestion and real notifications are deferred by the frontend-only scope.
- The first two GitHub Actions runs failed in the production-server phase; the dev webServer had overwritten `.next`. CI now rebuilds production after E2E and uses a separate production port. A later run passed smoke/link checks but exposed an ignored `coverage` route in the clean-checkout ZIP; that is fixed and the clean-checkout package passes. Remote CI status is tracked on PR #1.
- `npm audit` is not clean: remaining advisories affect the pinned Next.js/next-intl/Zod and Vitest toolchain. Next.js was upgraded within the 15.x line and Playwright was updated, but full major-version migrations were not undertaken in this frontend refresh; review these advisories before public deployment.
- The source ZIP has been generated, extracted, installed, built and browser-tested; the latest `frontend-v3` GitHub Actions run on `main` succeeded (lint, typecheck, unit tests, build, Playwright, production smoke, link crawl, source ZIP). The complete acceptance matrix remains open.

## Next exact step

1. Run the acceptance tests to completion: `export FONTCONFIG_FILE=/tmp/fonts/fonts.conf; ./node_modules/.bin/playwright test tests/e2e/acceptance.spec.ts` (dev server on 127.0.0.1:3000, browser binary from `/tmp/pajouhnama-browser.json`). Start with TEST-53 (slow, ~5-8 min), then TEST-54, TEST-55, TEST-56, TEST-57, TEST-58 and TEST-68 one at a time, fixing failures.
2. Update `REQUIREMENTS-MATRIX.md` and `TEST-REPORT.md` with the real pass/fail results.
3. Continue the remaining TEST-05–TEST-68 PARTIAL/NOT RUN cases (eligibility, source-down states, exact-time/timezone, saved-search edit/share, data export/delete) and add browser tests for them.
4. Check the in-progress `frontend-v3` CI run on `main` for the commit `5516b2d` and fix any failures.
