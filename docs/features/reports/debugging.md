# Reports Debugging Notes

- `StockStatus` enum order in PostgreSQL is `LOW_STOCK`, `IN_STOCK`, `OUT_OF_STOCK`. Sort clinical stock replenishment tables with an explicit `CASE` expression (`OUT_OF_STOCK` first, then `LOW_STOCK`, then `IN_STOCK`) instead of relying on enum declaration order.
- `MedicalCheckup.record` is stored as JSON and typed as `unknown | null` in Kysely types; always parse with `medicalRecordSchema.safeParse` before reading `summary[].components` or `summary[].medicines`.
- Do not gate initial desktop `useQuery` vs mobile `useInfiniteQuery` mounting with `apps/webapp/src/hooks/use-mobile.ts` (`useIsMobile`), which starts `undefined` (`false`) before `useEffect` and triggers a wasted initial desktop query on mobile. Use `apps/webapp/src/features/reports/components/use-report-mobile.ts` (`useReportMobile`), which reads `window.innerWidth < 768` synchronously on first render.
