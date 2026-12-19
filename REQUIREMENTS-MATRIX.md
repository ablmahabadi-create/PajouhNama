# REQUIREMENTS MATRIX — mandatory acceptance scenarios

Date: 2026-12-19

Statuses are evidence-based and conservative. **PASS** means the named representative check passed; it does not imply that the entire product contract or every edge case is certified. **PARTIAL** means some implementation/check exists but the complete scenario is not covered. **NOT RUN** means no execution evidence.

| Test | Scenario | Status | Evidence / remaining work |
| --- | --- | --- | --- |
| TEST-01 | Persian «تربیت دینی» retrieves Religious Education | PASS (unit) | Vitest bilingual-search test |
| TEST-02 | Moral Education is not an exact match without expansion | PASS (unit) | `nearMatches` and `searchCatalog` tests: «تربیت دینی» excludes Moral Education from exact results, lists it under close topics, and includes it only with `expand=1` |
| TEST-03 | Exact official ID ranks its record first | PASS (unit) | Search unit test: exact official ID query returns that record first |
| TEST-04 | Arabic ي/ك Persian query equivalence | PARTIAL | Normalization unit test passes; full result equivalence remains |
| TEST-05 | Multiple filters survive removing one filter | PASS (unit) | Unit test: removing the type filter keeps country, discipline and sort; results only grow |
| TEST-06 | Shared result URL restores results and order in a new tab | PASS (unit) | Server reads all state from the URL; unit test rebuilds the same filters and gets the same items, order and total. New-tab browser case not separately run |
| TEST-07 | Language switch preserves the same detail opportunity | PASS (rendered HTML) | Detail page language link keeps the same opportunity path (`/fa/opportunities/1/...`); query is appended after mount |
| TEST-08 | Back from detail preserves filters and result position | PASS (browser) | Playwright: open a `q=energy&sort=deadline` result, go back from detail; URL, 12 results, query/sort fields and scroll position are restored |
| TEST-09 | Guest can access the official reference without login | PARTIAL | Guest UI flows exist; external official reference not tested |
| TEST-10 | Saved opportunity survives refresh | PASS (browser) | Detail save/reload Playwright flow (re-run 2026-12-19) |
| TEST-11 | Removing a saved item does not delete the opportunity | PASS (unit) | Provider test: unsaving clears the saved list only; the record and its folder links stay recoverable |
| TEST-12 | Create, edit, rename and delete folders | PASS (unit) | Provider test: create, assign, rename and delete a folder; deleting clears membership but keeps saved items |
| TEST-13 | Save one opportunity in multiple folders without duplicates | PASS (unit) | Provider test: duplicate folder IDs collapse to one entry per folder |
| TEST-14 | Compare two and three opportunities | PASS (component) | Component test renders 2 and 3 columns and removes a column, updating the shared URL |
| TEST-15 | Differences-only comparison works | PASS (component) | Component test confirms identical rows are hidden and differing rows stay visible |
| TEST-16 | Mobile comparison remains usable | PASS (browser) | Playwright at 390×844: compare table for two opportunities is visible, has 3 header cells and no horizontal page overflow |
| TEST-17 | Program total budget is not used as each proposal amount | PARTIAL | Data model exists; financial filter scenario remains |
| TEST-18 | Rial and toman are distinguished | PASS (unit) | `format.test.ts`: IRR and IRT show separate labels in both locales |
| TEST-19 | Different currencies are not compared without a valid rate | PASS (unit) | Unit test: amount sort does not rank across currencies and falls back to stable ID order; no rate is invented |
| TEST-20 | Date-only deadline does not invent a time | PARTIAL | Date-only model/ICS tests; display edge cases remain |
| TEST-21 | Timezone deadline displays in the correct local time | NOT RUN | Exact-time/timezone test not run |
| TEST-22 | Passed mandatory preregistration has an independent warning | PASS (rendered HTML) | Detail page for record 40 shows a separate warning alert; no browser interaction test |
| TEST-23 | Extended opportunity shows the new deadline consistently | PARTIAL | Card, detail, calendar and compare all read the same deadline; detail shows previous/new deadline for record 10; full browser matrix remains |
| TEST-24 | Previous deadline remains in change history | PASS (unit/rendered HTML) | Change event keeps `oldValue`/`newValue`; detail change timeline now shows previous and new values |
| TEST-25 | Local extension scenario creates only one related notification | PASS (unit) | Provider test: pushing the same extension event three times creates one notification |
| TEST-26 | Cancelled opportunity is absent from active results | PASS (unit/HTML) | Fixed `open` collection to check acceptance status; unit test and production HTML: 0 cancelled in open, cancelled item found in closed |
| TEST-27 | Cancelled opportunity action reminder stops | NOT RUN | Reminder scenario not automated |
| TEST-28 | Broken source does not delete a record | NOT RUN | Source-down scenario not tested |
| TEST-29 | Broken link does not mark a call cancelled | NOT RUN | Broken-link scenario not tested |
| TEST-30 | Citizenship and host-country conditions are independent | PARTIAL | Eligibility fields exist; rule matrix not tested |
| TEST-31 | Unknown condition does not produce a definite positive | NOT RUN | Eligibility acceptance case not run |
| TEST-32 | Explicit mismatch gives a documented explanation | PARTIAL | Eligibility UI exists; evidence scenario not tested |
| TEST-33 | Unfunded opportunity does not show zero amount | PASS (unit) | `formatAmount` returns not-stated for unknown status even with a zero field; a stated zero still shows zero |
| TEST-34 | Research need without an action path is not a definite opportunity | PARTIAL | Needs collection separation tested; action-path case remains |
| TEST-35 | Duplicate reposts produce one main card/notification | NOT RUN | Dedup scenario not automated |
| TEST-36 | A new round has an independent record | PASS (unit/HTML) | Catalog test checks previous round IDs resolve to separate records; program page links them |
| TEST-37 | Multi-topic program has parent and independent topics | PASS (unit/HTML) | Catalog test checks every child topic resolves to its own record with `programId`; `/fa/programs/prog-digital-learning` links the children |
| TEST-38 | Private note survives refresh and is absent from public sharing | PARTIAL | Note reload tested; public-sharing absence not tested |
| TEST-39 | Create, edit and delete an action plan | PARTIAL | Create browser flow; edit/delete remain |
| TEST-40 | Document checklist is independent per opportunity | PASS (unit/HTML) | New persistent checklist in workspace state; provider test checks isolation per opportunity and reload; detail HTML renders the checklist |
| TEST-41 | Valid ICS file can be downloaded | PASS (browser/unit) | ICS download browser test and all-day unit test (browser re-run 2026-12-19) |
| TEST-42 | Saved-search create, rename, edit, share and delete | PARTIAL | Create/rename/run tested; edit/share/delete remain |
| TEST-43 | Alert dismissal and notification-language change | PARTIAL | Local notifications exist; full scenario not tested |
| TEST-44 | An event is not duplicated across shared searches | PASS (unit) | Notifications deduplicate by opportunity, type and title regardless of source search |
| TEST-45 | Error-report form rejects invalid input | PASS (browser/unit) | Invalid URL browser test and schema tests |
| TEST-46 | Error-report form does not claim real sending | PASS (browser) | UI explicitly says saved in this browser |
| TEST-47 | Link-suggestion and full opportunity forms are usable | PARTIAL | Representative forms tested; full flows remain |
| TEST-48 | A submitted suggestion is not published as approved | PARTIAL | Local-only storage tested; publication absence review remains |
| TEST-49 | Corrupt LocalStorage does not crash the app | PASS (unit) | Workspace provider test recovers from broken `pn2:state` and `pn-*` JSON and becomes ready with empty state |
| TEST-50 | Export and delete personal information | PARTIAL | Controls exist; complete export/delete scenario not tested |
| TEST-51 | Keyboard-only search, filter and detail use | PASS (browser) | Playwright `tests/e2e/acceptance.spec.ts`: Tab reaches search input, typing filters results, Enter opens detail, filter changes update the URL; 2026-12-19, dev server 127.0.0.1:3000 |
| TEST-52 | Dialog focus is managed correctly | PASS (browser) | Playwright `tests/e2e/acceptance.spec.ts`: date picker opens on Enter and closes on Escape, focus returns to the trigger; 2026-12-19 |
| TEST-53 | Light/dark mode checked on all pages | PARTIAL | Automated test exists in `tests/e2e/acceptance.spec.ts` (toggles theme on every route twice); not run to completion in this session (started, then interrupted) |
| TEST-54 | All pages checked in Persian and English | PARTIAL | Automated test exists in `tests/e2e/acceptance.spec.ts` (checks `lang`/`dir` on every route in both locales); not run in this session |
| TEST-55 | No unwanted horizontal overflow at 320px | PARTIAL | Automated test exists in `tests/e2e/acceptance.spec.ts` (checks 320px overflow on every route); not run in this session. Smoke already covers home at 320/390/1024/1440px in `fa` and `en` |
| TEST-56 | Direct, refresh, Back and Forward routes checked | PARTIAL | Automated test exists in `tests/e2e/acceptance.spec.ts` (direct URL, refresh, Back/Forward keep state); not run in this session |
| TEST-57 | Empty, error, incomplete and source-down states visible | PARTIAL | Automated test exists in `tests/e2e/acceptance.spec.ts` (checks empty/error/incomplete/source-down states); not run in this session |
| TEST-58 | All internal links and active buttons checked | PARTIAL | Automated test exists in `tests/e2e/acceptance.spec.ts` (clicks visible buttons on key pages); 274 internal paths already crawled with no broken links (2026-12-19); not run in this session |
| TEST-59 | Production build runs without JavaScript errors | PASS (browser) | Production server build and static export; Playwright 12/12 and smoke PASS on 2026-12-19 in both modes with no browser errors |
| TEST-60 | Final ZIP is extracted and extracted version retested | NOT RUN | Final package extraction/execution pending |
| TEST-61 | Clean checkout, locked install, imports, lint, typecheck, tests and build | PARTIAL | Local checks pass; clean-checkout and actual CI run pending |
| TEST-62 | Migration, rollback, quota, corrupt data and concurrent sessions | PARTIAL | Legacy key migration stays idempotent across reload (unit); quota, rollback and concurrent sessions remain not run |
| TEST-63 | Jalali picker conversion, boundaries, digits, keyboard/touch and popup | PARTIAL | Unit/browser representative tests; full picker matrix remains |
| TEST-64 | Fixed-clock dueFrom/dueTo real sample path | PARTIAL | Boundary unit tests; complete URL/language/back/refresh scenario remains |
| TEST-65 | Planner/calendar grid, all events and ICS timing/DST | PARTIAL | Grid/ICS unit, planner browser flow, paginated full event list with every event reachable and Today button; DST/exact-time zones remain |
| TEST-66 | URL migration, HTTP statuses, no-JS content, SEO and sitemap | PARTIAL | Hash/404/metadata tests pass; 308/no-JS/full SEO cases remain |
| TEST-67 | Performance regression with comparable baseline/trace | PARTIAL | Local Lighthouse `/fa` 2026-12-19: performance 84, accessibility 100, best-practices 96, SEO 58 (earlier run 90/100/100/58); no comparable baseline, trace or deployed measurement |
| TEST-68 | Interaction parity, races, persistence and focus restoration | PARTIAL | Automated test exists in `tests/e2e/acceptance.spec.ts` (rapid clicks, persistence, focus restoration); not run in this session |

## Backend-dependent scenarios

Real authentication, admin/editorial review, live integration rollback, multi-user access control and real notification delivery are **Deferred / Not Testable in Frontend-Only Phase**. They must not be marked PASS.

The overall contract is therefore **not fully signed off** until the remaining scenarios, final ZIP extraction/execution and actual CI run are completed.
