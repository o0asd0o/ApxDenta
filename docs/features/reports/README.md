# Reports Context

## Scope

Clinic reporting UI (`/reports`), shared report schemas, `@repo/domain/reports` PDF and Excel (`.xlsx`) export builders, and the `reports` tRPC router.

## Current Baseline

- `apps/webapp/src/features/reports/**`
- `apps/webapp/src/routes/_protected/reports.tsx`
- `packages/domain/src/reports/**` (`@repo/domain/reports`)
- `packages/domain/src/server/routes/reports/**`
- `packages/schemas/src/report.schema.ts`

## Tabs And Role Gating

- **Clinical & Treatments** (`clinic:view`): Reservation outcomes over time, No-Show & Cancel rate, diagnosed `ToothCondition` findings, medical vs cosmetic service mix, and treatment production with case acceptance (`MedicalService` and `CosmeticService` approval). Billed columns appear only when the viewer also holds `finance:view`. Individual encounter logs stay in Excel/PDF exports and link to `/reservations`.
- **Patients & Oral Health** (`clinic:view`): Patient census, latest `Medical Checkup` risk alerts (allergies, systemic conditions, elevated blood pressure >= 140/90 mmHg, and non-normal occlusion when present), and clinical recall registry. Demographics stay in Excel/PDF exports.
- **Providers & Operatories** (`clinic:view`): Doctor workload, chair hours, checkups, case acceptance, `PeripheralSet` workload share, and `StaffCertification` expiry compliance. Billed production and Billed per Chair Hour appear only with `finance:view`.
- **Financial & Billing** (`finance:view`): Collected revenue and collection ratio, unpaid Balance due with A/R aging buckets (`0-30`, `31-60`, `61-90`, `90+` days), cash-basis operating expenses (`PAID` `Expense`, `PAID` `Purchase`, paid non-cancelled `StockOrder`, paid active `Peripheral` per ADR 0005), gross profit (omitted when any paid `Bill` lacks `directCost`), payment methods, billing by charge type, and itemized billing ledger. `Clinic Account` movement stays in Excel/PDF exports and links to `/accounts`.
- **Supplies & Assets** (`physicalAsset:view`): Physical asset valuation, reorder alerts, stock orders spend (with Supply Cost % of collected revenue when viewer also holds `finance:view`), pharmacology valuation by `StockCategory`, recorded component and medicine usage from `MedicalCheckup.record`, vendor stock orders, and clinical stock reorder list (defaulting to `ALERTS`). Full `Peripheral` registry stays in Excel/PDF exports and links to `/peripherals`.

## Exports

- Every active tab converts its loaded payload into a `ReportDocument` via `apps/webapp/src/features/reports/__export-builders.ts`.
- **Excel (`.xlsx`)**: Generated on demand via `@repo/domain/reports` (`createReportXlsx`) as a multi-sheet OOXML workbook (`Summary` plus one worksheet per table section) with formula-injection neutralization and PHP currency/percent formatting.
- **PDF (`.pdf`)**: Generated on demand via `@repo/domain/reports` (`createReportPdf`), reusing the shared `pdfmake` runtime and `APXDENTA_ICON_SVG` in `packages/domain/src/pdf/index.ts`.

## Load When

Load this context for changes to `/reports`, report tabs, report queries, report access control, or Excel/PDF report exports.
