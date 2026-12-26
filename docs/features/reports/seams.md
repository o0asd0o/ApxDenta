# Reports Seams

## Access Boundary

`packages/domain/src/server/routes/reports/handlers/db-operations/queries/get-report-access.query.ts` resolves organization membership and active `Staff` status into `canViewClinic`, `canViewFinance`, and `canViewPhysicalAsset` capabilities plus Organization branding (`name`, `address`, `slogan`). Every report handler enforces the matching capability and tenant `organizationId`.

## Table Pagination Boundary

- All five main report tables (`getClinicalTreatments`, `getPatientsRegistry`, `getProviderDoctors`, `getFinancialLedger`, `getInventoryStocks`) use `executeWithOffsetPagination` with server-side search and filter inputs.
- Matching the Staff List split, `useReportMobile` (`apps/webapp/src/features/reports/components/use-report-mobile.ts`) resolves `< 768px` synchronously on first render so desktop viewports mount `useQuery` + `Paginate` while mobile viewports mount `useInfiniteQuery` (`excludeTotalCount: true`) inside `ReportInfiniteList` (`react-infinite-scroll-component`) without firing a wasted initial desktop query.

## Export Boundary

- `@repo/domain/reports` (`packages/domain/src/reports/index.ts`) defines the `ReportDocument`, `ReportCell` (`textCell` / `numberCell`), `createReportPdf`, and `createReportXlsx` contract.
- Both `createReportPdf` and `createReportXlsx` lazy-import their builders so `pdfmake` and the OOXML serializer stay split out of the main webapp bundle.
- `apps/webapp/src/features/reports/__export-builders.ts` maps each tab's tRPC response into a `ReportDocument`, keeping export formatting consistent between `.xlsx` and `.pdf`.

## Workspace access

Doctor reports derive the provider from the linked Staff. Clinical, Patients, Providers and their exports use the same scope and omit monetary values. General Staff can use Clinical, Patients and Inventory. Providers and Financial requests require separate authorization even when a tab is hidden.
