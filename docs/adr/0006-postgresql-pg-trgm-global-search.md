# PostgreSQL pg_trgm for Global Search

ApxDenta implements fuzzy global search across all 15 clinic, finance, and physical-asset entities using PostgreSQL's built-in `pg_trgm` extension (`word_similarity` + `ILIKE` backed by GIN `gin_trgm_ops` indexes) behind a single `trpc.search.global` endpoint, rather than deploying Typesense or Meilisearch.

Every clinic record is strictly scoped to a single `Organization`, so per-clinic tables stay in the hundreds to tens of thousands of rows where `pg_trgm` queries resolve in tens of milliseconds with zero additional infrastructure, zero index-sync drift across write commands, and authoritative server-side `organizationId` and `member.role` filtering. Revisit a dedicated search engine only if multi-clinic catalogs grow into millions of rows or measured search latency consistently exceeds 150 ms.

**Affects**: `packages/domain/src/db/prisma/migrations/20261224120000_global_search_pg_trgm/**`, `packages/domain/src/server/routes/search/**`, `packages/schemas/src/search.schema.ts`, `apps/webapp/src/components/header/**`
