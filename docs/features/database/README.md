# Database Context

## Scope

Prisma schema, migrations, database client exports, and seed fixtures under `packages/domain/src/db`.

## Current Baseline

- `packages/domain/src/db/index.ts`
- `packages/domain/src/db/client.ts`
- `packages/domain/src/db/prisma/schema.prisma`
- `packages/domain/src/db/prisma/migrations/**`
- `packages/domain/src/db/seed.ts`
- `packages/domain/src/db/seed/**`
- `packages/domain/src/db/seeder-fixtures/**`

## Production Migrations

- Prisma schema and migration history are owned by `@repo/domain` (`packages/domain/src/db/prisma/schema.prisma`) and read `SERVER_POSTGRES_URL` from the process environment.
- Use `bun run db:migrate:deploy` (which runs `prisma migrate deploy` in `packages/domain` without `.env.local`) for CI/Coolify deployments — never `prisma migrate dev`.
- Use `bun run build:server:deploy` to run `prisma migrate deploy` as a pre-build step before building `@repo/server...` (requires `SERVER_POSTGRES_URL` to be available and reachable at build time), or `bun run start:server:deploy` to run migrations right before starting `@repo/server`.

## Development Seeding

- In-app button seeders (`apps/webapp/src/components/@seeders`) and the `seeder` tRPC router have been removed; seeding lives exclusively in `@repo/domain` under `packages/domain/src/db/seed.ts`, `packages/domain/src/db/seed/**`, and `packages/domain/src/db/seeder-fixtures/**`.
- Run `bun run db:seed` from the repo root, `apps/server`, or `packages/domain` (or `bun run --cwd packages/domain prisma:seed` / `prisma db seed`).
- `ensureDefaultDemoAccount` persists the default `demo@gmail.com` / `demopassword123!` user, verified credential account, and owner `Organization` membership across runs.
- Each run refreshes the demo `Organization`'s mock data in place inside a single transaction and anchors all time-bound records (PH holidays, `Staff` tenure/certifications, `Peripheral` purchases, `StockOrder`, `Purchase`, `Reservation`, `MedicalCheckup`, `Bill`, `BillHistory`, and `AssetTransfer`) to the run's `startedAt` timestamp.

## Reservation Conflict Boundary

Reservations are scheduled against a `PeripheralSet` (a configured facility
such as a chair + equipment), not against a doctor. The `Reservation` row
stores `peripheralSetId` and uses it as the conflict boundary; two
reservations on different peripheral sets in the same window are allowed,
even if they share a doctor.

A `PeripheralSet` is organization-scoped, activatable, and compatible with
zero or more `Treatment` rows through the implicit `_TreatmentPeripheralSets`
join table. The peripheral set is exposed to the webapp through the
`trpc.peripherals` router (`getPeripheralSets`, `getAvailablePeripheralSets`).

The overlap check uses a half-open range `[startTime, endTime)`, so
back-to-back reservations on the same peripheral set are allowed. The
backend revalidates peripheral-set compatibility with the treatment on
both create and reschedule.

## Load When

Load this context for database schema, migration, database client, seed fixture, or persistence-contract changes.

## Update Triggers

Update this file when schema invariants, migration strategy, model ownership, seed data rules, or persistence boundaries change.

- `ToothCondition` is a shared reference catalog keyed by code. The data migration supplies starter conditions without replacing existing codes. Scope checkups through the Patient and Reservation, and services through their Organization.
- `MedicalCheckupDraft` stores partial progress separately from clinical history. Draft writes and Done serialize on the Reservation row. Done clears the visit's drafts in the same transaction as the checkup write.
- The submitted checkup stores a versioned Medical Record snapshot. MedicalService status mirrors completed teeth. Each cosmetic arch has its own outcome.
- `MedicalRecordDraft` belongs to one author and submitted checkup. Replacing the plan, saving the record or finishing the visit clears its drafts in the same transaction. Late writes must match the submitted version and an open visit.
