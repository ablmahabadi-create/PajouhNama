# BUG AUDIT — PajouhNama Frontend v3

Date: 2026-12-18
This file records the confirmed issues addressed in the active Next.js refresh. It is not a claim that every old or unexecuted acceptance case is closed.

| ID | Severity | Issue and reproduction | Fix in active code | Regression evidence |
| --- | --- | --- | --- | --- |
| P0-01 | Critical | Legacy route/build integration could prevent the application from running. | Kept old pages as `src/legacy-pages/`, updated `src/main.js`, and made App Router the active entry point. | Production build and browser smoke pass. |
| P0-02 | Critical | Bilingual search could miss the English Religious Education record for «تربیت دینی». | Added normalized bilingual search/synonyms in `src/domain/search.ts`. | Vitest bilingual-search test passes. |
| P1-01 | High | Language switching could lose the current path/query. | Locale link preserves the pathname and query; legacy hash bridge added. | Playwright language-switch and hash-migration tests pass. |
| P1-02 | High | Compare state was not reliably available after navigation/reload. | Workspace provider persists compare IDs and the compare page uses URL IDs first, then workspace IDs. | Playwright detail/compare/reload flow passes. |
| P1-03 | High | Planner selection/date assertions could use the wrong locale/task/date format. | Locale-aware planner mapping and English-task/date assertions; shared Jalali picker retained. | Planner/ICS Playwright test and date unit tests pass. |
| P1-04 | High | Narrow screens could overflow in the header/date picker. | Logical responsive CSS and narrow-screen wrapping fixes. | 320px overflow probes and browser smoke pass. |
| P1-05 | High | Profile form and provider state could diverge after navigation. | Added profile-form synchronization with workspace state. | Browser smoke passes. |
| P2-01 | Medium | Saved-search editing lacked complete local controls. | Added rename/share/run/delete controls and provider update support. | Playwright saved-search flow passes. |
| P2-02 | Medium | Build emitted autoprefixer mixed-support warnings. | Replaced the affected `align-items: end` declarations with `flex-end`. | Final production build has no autoprefixer warning. |
| P2-03 | Medium | CI production server failed after the dev webServer overwrote `.next`; smoke/link-check diagnosis was also unclear. | Direct Next webServer, separate production port 3100, production rebuild after E2E, and `always()` cleanup with separate smoke/link steps. | Equivalent local CI sequence passes; remote result is tracked on PR #1. |
| P2-04 | Medium | A folder link rendered from hydrated local state could occasionally ignore an immediate click. | Folder navigation uses native anchors so it works before/after hydration; the browser test also waits for the destination URL. | Repeated full Playwright runs pass (three consecutive runs). |
| P1-06 | High | A reversed deadline range (`dueFrom > dueTo`) showed an error but still filtered results silently. | `matchesDeadline` in `src/domain/search.ts` no longer applies a reversed range; the search page keeps the visible error. | Vitest reversed-range test in `tests/domain/search.test.ts`; production HTML still shows the alert. |
| P1-07 | High | «تربیت دینی» gave no hint that Moral Education exists as a close topic, and search had no expansion control (TEST-02). | Added near-topic variants, `nearMatches`, optional `expand=1` query expansion and a separate close-topics block on the search page; saved searches keep the flag. | Vitest near-match/expansion tests; rendered `/fa/search?q=تربیت دینی` lists «تربیت اخلاقی و شهروندی» only in the close-topics block. |
| P2-06 | Medium | The planner date picker defaulted to Gregorian in the English UI, against the shared Jalali-first picker rule. | Planner always passes `calendar="jalali"`; the in-picker switch still allows explicit Gregorian entry. | Typecheck/build pass; the updated Playwright flow was not run in this sandbox (browser system libraries missing). |
| P2-07 | Medium | The calendar event list stopped at 20 items and told users to download ICS to see the rest. | Calendar list shows every event with 10-per-page pagination and a Today button. | Rendered `/en/calendar` HTML contains the pager and Today button; Playwright run blocked in this sandbox. |
| P2-05 | Medium | Source ZIP omitted the active `coverage` route because `.gitignore` and packaging exclusions matched nested directories named `coverage`. | Anchored the ignore rule to `/coverage/`, restricted packaging exclusions to the repository root, added required-archive-file assertions, and verified a clean checkout. | Clean-checkout ZIP and 76-page build pass. |

## Open verification risks

No P0/P1 failure remains in the specific flows listed above. The complete TEST-01–TEST-68 matrix, full manual accessibility review, cross-browser runs, multi-session/quota/corrupt-storage migration cases and deployed performance/SEO checks are **not closed**. They remain verification work, not hidden PASS claims.
