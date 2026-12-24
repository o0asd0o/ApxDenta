# Server API Seams

## Known Seams

Document stable server API extension boundaries here as they are confirmed.

Initial candidates to validate before documenting deeply:

- Hono server entrypoint and middleware under `apps/server/src`.
- Domain server routes under `packages/domain/src/server/routes`.
  - `search.global` (`packages/domain/src/server/routes/search/`): single org-scoped, role-gated fuzzy search endpoint using PostgreSQL `pg_trgm` (`word_similarity` + `ILIKE`) across all 15 clinic, finance, and physical-asset models, returning grouped `GlobalSearchHit` items shared via `@repo/schemas`.
- API client boundary consumed by the webapp.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:
