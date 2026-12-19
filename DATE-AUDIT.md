# DATE AUDIT — Jalali and Gregorian handling

| Input | Active component/module | Verification |
| --- | --- | --- |
| Search deadline from/to | `src/components/jalali-date-picker.tsx`, `src/domain/search.ts` | URL parsing, invalid-date rejection, reversed-range warning and boundary unit tests |
| Planner task date | `src/components/workspace-pages.tsx`, `src/domain/date.ts` | Browser planner flow and conversion tests |
| Calendar/planner grid | `src/domain/date.ts` (`monthGrid`) | Saturday-first Jalali grid, Farvardin 1404 six-row case and Esfand day-count tests |
| ICS all-day event | `src/domain/date.ts` (`buildICS`) | `DTSTART;VALUE=DATE:20250321` and next-day `DTEND` unit test |
| Deadline display | `src/domain/format.ts`, detail/card/calendar/compare components | Locale-aware formatting; exact-time/timezone cases still require the full acceptance matrix |

Date-only values use Gregorian `YYYY-MM-DD` in URLs/data. Jalali conversion is deliberately separate from instant/timezone conversion. No fake time is added to a date-only deadline. Native `input type="date"` is not used as a substitute for the shared Jalali picker.

Still to verify manually/automated: all three digit sets, keyboard/touch behavior, reversed-range warning in every form, exact-time zones, DST transitions and all calendar event limits.
