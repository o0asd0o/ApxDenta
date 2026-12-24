# Database Seams

## Known Seams

Document stable database extension boundaries here as they are confirmed.

Initial candidates to validate before documenting deeply:

- Prisma schema and migration history under `packages/domain/src/db/prisma`.
  - Migration `20261224120000_global_search_pg_trgm` enables `pg_trgm` and adds `gin_trgm_ops` indexes on searchable text columns for `trpc.search.global`.
- Database client exports consumed by domain routes and auth services.
- Modular backend seeder (`packages/domain/src/db/seed/**`) and fixtures (`packages/domain/src/db/seeder-fixtures/**`) covering reference catalogs, `Vendor`, `Stock`, `StockOrder`, `Peripheral`, `PeripheralUnit`, `PeripheralSet`, `Treatment`, `Staff`, `Patient`, `Reservation`, `MedicalCheckup`, `Clinic Account`, `Payment Method`, `Bill`, `Purchase`, and `Account Transfer`.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:
