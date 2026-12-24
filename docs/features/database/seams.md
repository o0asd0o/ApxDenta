# Database Seams

## Known Seams

Document stable database extension boundaries here as they are confirmed.

Initial candidates to validate before documenting deeply:

- Prisma schema and migration history under `packages/domain/src/db/prisma`.
- Database client exports consumed by domain routes and auth services.
- Modular backend seeder (`packages/domain/src/db/seed/**`) and fixtures (`packages/domain/src/db/seeder-fixtures/**`) covering reference catalogs, `Vendor`, `Stock`, `StockOrder`, `Peripheral`, `PeripheralUnit`, `PeripheralSet`, `Treatment`, `Staff`, `Patient`, `Reservation`, `MedicalCheckup`, `Clinic Account`, `Payment Method`, `Bill`, `Purchase`, and `Account Transfer`.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:
