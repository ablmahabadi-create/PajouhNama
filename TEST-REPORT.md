# TEST REPORT — PajouhNama Frontend v3

Date: 2026-12-18
Environment: local Linux sandbox, Node.js v22.22.3, npm 10.9.8, Next.js production server, Chromium resolved by `scripts/prepare-browser.mjs`.

## Commands and actual results

| Command | Result | Notes |
| --- | --- | --- |
| `npm test` | **PASS — 8 files, 65 tests** | Domain, validation, catalog, date, money format, near-topic/expansion, collection/ranking/currency, compare component and workspace/checklist/folder/notification-dedup/storage tests. |
| `npm run typecheck` | **PASS** | TypeScript strict check. |
| `npm run lint` | **PASS** | Active application and final extracted source both pass. |
| `npm run build` | **PASS — 76 static pages** | Production App Router build (latest run 2026-12-19 after the search/calendar/planner fixes). |
| Production HTML checks (curl on `next start`) | **PASS** | Close-topics block and `expand=1`; reversed range alert; calendar Today/pager; `collection=open` has 0 cancelled cards while `collection=closed` shows them; detail pages render the document checklist, the pre-registration warning (record 40) and previous/new deadline (record 10); Share button is present. |
| Playwright in the current sandbox | **BLOCKED (environment)** | The packaged Chromium is not protocol-compatible with Playwright here, and the Playwright-downloaded Chromium lacks system libraries (no root to install them). The earlier 10/10 result below was recorded before this change; the updated planner/calendar/search flows still need a browser run on a machine with working Chromium. |
| `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3001 npx playwright test` | **PASS — 10/10 (earlier run)** | Production browser workflows, including compare/planner, forms, migration, SEO and axe. Not re-run after the 2026-12-19 changes because the sandbox browser could not start. |
| `NEXT_BASE_URL=http://127.0.0.1:3001 npm run smoke` | **PASS** | Browser smoke flows without browser errors. |
| `NEXT_BASE_URL=http://127.0.0.1:3001 node scripts/check-links.mjs` | **PASS — 274 paths** | Internal links crawled from 46 seed pages; no broken internal links. |
| Extracted source ZIP: `npm ci`, lint, typecheck, unit tests and build | **PASS** | Fresh extraction, locked install, 41 tests and 76 static pages; active `src/` tree matches the archive. |
| Extracted source ZIP: smoke and Playwright | **PASS** | Smoke PASS and **10/10** browser tests on the extracted production server. |
| Final local Lighthouse `/fa` | **Performance 90 / Accessibility 100 / Best practices 100 / SEO 58** | Single local demo run after the final dependency update; not a deployed-site or before/after benchmark. |

The production server used for the browser runs was `next start` on port 3001. Playwright also has a `webServer` configuration for CI. The first two GitHub Actions runs passed install, lint, typecheck, unit tests, build and Playwright, but failed in the production-server phase. The second run showed that the dev webServer had overwritten `.next`; the workflow now uses a direct Next webServer, a separate production port (3100), and rebuilds production after E2E. The equivalent local sequence passes smoke and the 274-link crawl. A later run reached packaging but failed because the active `coverage` route was ignored in a clean checkout; the ignore rule is now anchored and the clean-checkout ZIP passes. Remote CI status is tracked on PR #1. `npm ci` succeeds, but `npm audit` still reports advisories in the pinned dependency toolchain; this is an open security-review item, not a clean-audit claim.

## Acceptance-test coverage

The mandatory TEST-01–TEST-68 list is broader than the automated suites above. The following statuses are deliberately honest:

| Area | Status | Evidence / remaining work |
| --- | --- | --- |
| Bilingual search and catalog fixtures | Partially verified | Unit tests and browser search flows pass; every mandatory query/filter/migration case is not individually automated. |
| Dates, Jalali picker, planner and ICS | Partially verified | Conversion/boundary/unit tests and planner/ICS browser tests pass; all keyboard, touch, timezone, DST and every calendar event case remain to be checked. |
| Workspace persistence and migration | Partially verified | Save/compare/folder/note/planner flows and reload persistence pass; multi-session isolation, quota, corrupt storage and full migration matrix remain not run. |
| Forms, public pages and internal links | Partially verified | Form validation/local-only behavior and 274-link crawl pass; every button, deep link, error/empty/source-down state is not individually exercised. |
| Responsive and accessibility | Partially verified | 320px smoke/overflow checks and axe on key pages pass; full manual keyboard, screen-reader, focus and dark-mode review is not complete. |
| Production and delivery | Partially verified | Production build, extracted-ZIP build and browser runs pass; actual GitHub Actions execution remains pending. |

## Not run / deferred

- Firefox and WebKit browser runs.
- Full manual WCAG 2.2 AA audit and assistive-technology testing.
- Real backend, authentication, admin/editorial, live-source and notification tests (out of frontend-only scope).
- Deployed Lighthouse/performance baseline and public indexing test; the demo is noindex by default.
- Full TEST-01–TEST-68 sign-off. This report is **not** a claim that the whole contract is complete.

## Reproduction

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run package:zip
```

For a running production server, use the `PLAYWRIGHT_BASE_URL`/`NEXT_BASE_URL` commands shown in `README.md`.
