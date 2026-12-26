# Reports Debugging Notes

- `StockStatus` enum order in PostgreSQL is `LOW_STOCK`, `IN_STOCK`, `OUT_OF_STOCK`. Sort clinical stock replenishment tables with an explicit `CASE` expression (`OUT_OF_STOCK` first, then `LOW_STOCK`, then `IN_STOCK`) instead of relying on enum declaration order.
- `MedicalCheckup.record` is stored as JSON and typed as `unknown | null` in Kysely types; always parse with `medicalRecordSchema.safeParse` before reading `summary[].components` or `summary[].medicines`.
- Do not gate initial desktop `useQuery` vs mobile `useInfiniteQuery` mounting with `apps/webapp/src/hooks/use-mobile.ts` (`useIsMobile`), which starts `undefined` (`false`) before `useEffect` and triggers a wasted initial desktop query on mobile. Use `apps/webapp/src/features/reports/components/use-report-mobile.ts` (`useReportMobile`), which reads `window.innerWidth < 768` synchronously on first render.
- If Recharts reports a width and height of -1 on mount, pass the chart’s fixed pixel height to `ResponsiveContainer` and keep its width responsive. The parent’s CSS height is unavailable until the first measurement. Use the same height for loading and empty states.
- A PDF page with only a footer can come from the last section’s bottom margin. Keep spacing between sections and omit it after the final section.
