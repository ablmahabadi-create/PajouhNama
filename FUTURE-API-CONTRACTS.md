# FUTURE API CONTRACTS

No live API is implemented. A future adapter should expose typed equivalents of the domain objects in `src/domain/types.ts` and keep the current fixture adapter replaceable.

Suggested endpoints (contract only, not implemented):

- `GET /opportunities` with locale, query, collection, geography, discipline and deadline filters.
- `GET /opportunities/:id` and localized slug resolution.
- `GET /organizations`, `/countries`, `/disciplines` and `/programs`.
- Authenticated personal-state synchronization, if ever required; browser-local state remains the default demo.

The future service must define validation, pagination, stable IDs, deadline precision/timezones, currency units, source availability, authentication/authorization and error semantics. No endpoint URL or credential is configured in this repository.
