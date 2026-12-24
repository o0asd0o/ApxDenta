import type { ReportDocument } from './types';

export * from './types';

export async function createReportPdf(doc: ReportDocument, timeZone?: string) {
  const { renderReportPdf } = await import('./pdf');

  return renderReportPdf(doc, timeZone);
}

export async function createReportXlsx(doc: ReportDocument, timeZone?: string) {
  const { buildReportXlsx } = await import('./xlsx');

  return buildReportXlsx(doc, timeZone);
}
