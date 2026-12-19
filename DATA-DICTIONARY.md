# DATA DICTIONARY

The active catalog is fictional fixture data adapted by `src/domain/catalog.ts`.

| Entity | Important fields | Notes |
| --- | --- | --- |
| Opportunity | `id`, `officialId`, `slug`, `fa`/`en`, `recordType`, `collection`, `country`, `sponsorId`, `primaryDiscipline`, `deadlineDate`, `deadlineTime`, `timezone`, amounts/currency, eligibility and source fields | Date-only deadlines have no invented time; unknown amounts are not zero |
| Organization | `id`, `fa`/`en`, `country`, `desc`, `website`, `roles`, `fields` | Demo organizations only |
| Country | `code`, `fa`/`en`, `region`, `continent`, `flag` | Used for geography filters and detail routes |
| Discipline | `id`, `parent`, `fa`/`en`, `keywordsFa`, `keywordsEn` | Supports bilingual search and hierarchical browsing |
| Program | `id`, `name`, `childIds`, `totalProgramBudget`, `currency`, `deadlineOffset` | Program budget is not treated as an individual proposal amount |
| Workspace state | saved IDs, compare IDs, folders, notes, planner tasks, saved searches, notifications, profile and preferences | Persisted locally under `pn2:state`; not shared with a server |

The fixture set contains 91 records: 77 opportunities, 8 research needs and 6 archive records (31 Iran-focused, 60 international-focused and 69 Iran-related). These are demo counts, not live inventory claims.
