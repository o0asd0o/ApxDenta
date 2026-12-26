import type {
  Content,
  TableCell,
  TDocumentDefinitions,
} from 'pdfmake/interfaces';

import { APXDENTA_ICON_SVG, createPdf } from '../pdf';
import {
  formatReportCellDisplay,
  formatReportTimestamp,
  type ReportColumn,
  type ReportDocument,
  type ReportMetric,
  type ReportTableSection,
} from './types';

const INK = '#0F172A';
const MUTED = '#64748B';
const BORDER = '#E2E8F0';
const HEADER_BORDER = '#CBD5E1';
const HEADER_BG = '#F8FAFC';
const BRAND = '#4258EB';

const resolveAlignment = (column: ReportColumn) => {
  if (column.align) return column.align;

  if (
    column.format === 'currency' ||
    column.format === 'number' ||
    column.format === 'percent'
  ) {
    return 'right' as const;
  }

  return 'left' as const;
};

const resolveColumnWidths = (columns: ReportColumn[]): (string | number)[] => {
  if (columns.length === 0) return [];

  const totalWeight = columns.reduce(
    (sum, column) => sum + (column.width ?? 16),
    0,
  );

  return columns.map((column) => {
    const share = Math.max(
      8,
      Math.round(((column.width ?? 16) / totalWeight) * 100),
    );

    return `${share}%`;
  });
};

const buildMetricsBlock = (metrics: ReportMetric[]): Content[] => {
  if (metrics.length === 0) return [];

  const rows: Content[] = [];
  const perRow = metrics.length <= 4 ? metrics.length : 4;

  for (let start = 0; start < metrics.length; start += perRow) {
    const slice = metrics.slice(start, start + perRow);

    const cells: TableCell[] = slice.map((metric, idx) => ({
      fillColor: HEADER_BG,
      margin: [8, 7, 8, 7],
      stack: [
        {
          text: metric.label.toUpperCase(),
          fontSize: 7,
          bold: true,
          color: MUTED,
          characterSpacing: 0.4,
        },
        {
          text: metric.value,
          fontSize: 12.5,
          bold: true,
          color: start === 0 && idx === 0 ? BRAND : INK,
          marginTop: 3,
        },
        ...(metric.detail
          ? [
              {
                text: metric.detail,
                fontSize: 7.5,
                color: MUTED,
                marginTop: 2,
              },
            ]
          : []),
      ],
    }));

    while (cells.length < perRow) {
      cells.push({ text: '', border: [false, false, false, false] });
    }

    rows.push({
      marginBottom: 12,
      table: {
        widths: Array.from({ length: perRow }, () => '*'),
        body: [cells],
      },
      layout: {
        hLineWidth: () => 0.6,
        vLineWidth: () => 0.6,
        hLineColor: () => BORDER,
        vLineColor: () => BORDER,
      },
    });
  }

  return rows;
};

const buildSectionBlock = (
  section: ReportTableSection,
  isLast: boolean,
): Content => {
  const headingStack: Content[] = [
    {
      text: section.title,
      bold: true,
      fontSize: 10.5,
      color: INK,
      marginBottom: section.subtitle ? 2 : 6,
    },
  ];

  if (section.subtitle) {
    headingStack.push({
      text: section.subtitle,
      fontSize: 8.5,
      color: MUTED,
      marginBottom: 6,
    });
  }

  if (section.rows.length === 0) {
    headingStack.push({
      text: section.emptyMessage ?? 'No records recorded for this period.',
      fontSize: 8.5,
      italics: true,
      color: MUTED,
      marginBottom: 6,
    });

    return {
      marginTop: 8,
      marginBottom: isLast ? 0 : 10,
      stack: headingStack,
    };
  }

  const headerCells: TableCell[] = section.columns.map((column) => ({
    text: column.header.toUpperCase(),
    bold: true,
    fontSize: 7.5,
    color: MUTED,
    fillColor: HEADER_BG,
    characterSpacing: 0.4,
    alignment: resolveAlignment(column),
  }));

  const bodyRows: TableCell[][] = section.rows.map((row) =>
    section.columns.map((column, colIdx) => ({
      text: formatReportCellDisplay(
        row[colIdx] ?? { kind: 'empty' },
        column.format,
      ),
      fontSize: 8.5,
      color: INK,
      alignment: resolveAlignment(column),
    })),
  );

  return {
    marginTop: 8,
    marginBottom: isLast ? 0 : 12,
    stack: [
      ...headingStack,
      {
        table: {
          headerRows: 1,
          keepWithHeaderRows: 1,
          dontBreakRows: true,
          widths: resolveColumnWidths(section.columns),
          body: [headerCells, ...bodyRows],
        },
        layout: {
          vLineWidth: () => 0,
          hLineWidth: (i) => (i === 0 ? 0.6 : i === 1 ? 1 : 0.4),
          hLineColor: (i) => (i === 1 ? HEADER_BORDER : BORDER),
          paddingTop: () => 5,
          paddingBottom: () => 5,
          paddingLeft: () => 5,
          paddingRight: () => 5,
        },
      },
    ],
  };
};

export function buildReportPdfDefinition(
  doc: ReportDocument,
  timeZone?: string,
): TDocumentDefinitions {
  const clinic = doc.clinicName || 'ApxDenta';
  const generatedLabel = formatReportTimestamp(doc.generatedAt, timeZone);

  const clinicStack: Content[] = [
    { text: clinic, bold: true, fontSize: 11, color: INK },
  ];

  if (doc.clinicAddress) {
    clinicStack.push({
      text: doc.clinicAddress,
      fontSize: 8.5,
      color: MUTED,
      marginTop: 2,
    });
  }

  return {
    info: {
      title: `${clinic} - ${doc.title}`,
      creationDate: new Date(doc.generatedAt),
    },
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins: [36, 36, 36, 44],
    defaultStyle: { fontSize: 9, color: INK, lineHeight: 1.25 },
    footer: (page, pages) => ({
      columns: [
        { text: `${clinic} · ${doc.title} (${doc.periodLabel})` },
        { text: `Page ${page} of ${pages}`, alignment: 'right' },
      ],
      margin: [36, 12, 36, 0],
      color: MUTED,
      fontSize: 8,
    }),
    content: [
      {
        columnGap: 10,
        columns: [
          {
            svg: APXDENTA_ICON_SVG,
            width: 28,
            height: 28,
            margin: [0, 2, 0, 0],
          },
          { stack: clinicStack },
          {
            width: 'auto',
            alignment: 'right',
            stack: [
              { text: doc.title, bold: true, fontSize: 15, color: INK },
              {
                text: `${doc.periodLabel} · Generated ${generatedLabel}`,
                fontSize: 8.5,
                color: MUTED,
                marginTop: 3,
              },
            ],
          },
        ],
        marginBottom: 12,
      },
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: 770,
            y2: 0,
            lineWidth: 0.6,
            lineColor: BORDER,
          },
        ],
        marginBottom: 14,
      },
      ...buildMetricsBlock(doc.metrics),
      ...doc.sections.map((section, index) =>
        buildSectionBlock(section, index === doc.sections.length - 1),
      ),
    ],
  };
}

export function renderReportPdf(doc: ReportDocument, timeZone?: string) {
  return createPdf(buildReportPdfDefinition(doc, timeZone));
}
