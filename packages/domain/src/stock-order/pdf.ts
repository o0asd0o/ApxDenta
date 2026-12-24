import type { TDocumentDefinitions } from 'pdfmake/interfaces';

import { APXDENTA_ICON_SVG, createPdf } from '../pdf';
import {
  calculateStockOrderLineTotal,
  calculateStockOrderTotals,
  formatStockCurrency,
  formatStockOrderDate,
  formatStockOrderStatus,
} from './format';
import type { StockOrderDocument } from './index';

export function renderStockOrderPdf(
  order: StockOrderDocument,
  timeZone?: string,
) {
  const { orderNumber, vendor, items, note } = order;
  const date = formatStockOrderDate(order.createdAt, timeZone);
  const status = formatStockOrderStatus(order, timeZone);
  const { subtotal } = calculateStockOrderTotals(items);
  const ink = '#0F172A';
  const muted = '#64748B';
  const border = '#E2E8F0';
  const total = formatStockCurrency(subtotal);

  const vendorDetails = [
    vendor?.contactPerson,
    vendor?.address,
    [vendor?.contactNumber, vendor?.email].filter(Boolean).join(' · '),
  ].filter((value): value is string => !!value);

  const document: TDocumentDefinitions = {
    info: {
      title: `Stock order ${orderNumber}`,
      creationDate: new Date(order.createdAt),
    },
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 48],
    defaultStyle: { fontSize: 9.5, color: ink, lineHeight: 1.3 },
    footer: (page, pages) => ({
      columns: [
        { text: `ApxDenta · #${orderNumber}` },
        { text: `${page} / ${pages}`, alignment: 'right' },
      ],
      margin: [40, 12, 40, 0],
      color: muted,
      fontSize: 8.5,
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
          {
            stack: [
              {
                text: 'STOCK ORDER',
                color: '#4258EB',
                bold: true,
                fontSize: 8,
                characterSpacing: 0.6,
              },
              {
                text: `#${orderNumber}`,
                bold: true,
                fontSize: 16,
                marginTop: 1,
              },
            ],
          },
          {
            width: 'auto',
            alignment: 'right',
            stack: [
              { text: status, bold: true, fontSize: 9.5, color: ink },
              { text: date, fontSize: 9, color: muted, marginTop: 2 },
            ],
          },
        ],
        marginBottom: 18,
      },
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: 515,
            y2: 0,
            lineWidth: 0.6,
            lineColor: border,
          },
        ],
        marginBottom: 16,
      },
      {
        stack: [
          {
            text: 'VENDOR',
            color: muted,
            bold: true,
            fontSize: 7.5,
            characterSpacing: 0.6,
            marginBottom: 3,
          },
          {
            text: vendor?.name ?? '—',
            fontSize: 11,
            bold: true,
            color: ink,
            marginBottom: vendorDetails.length ? 2 : 0,
          },
          ...vendorDetails.map((line) => ({ text: line, color: muted })),
        ],
        marginBottom: 20,
      },
      {
        table: {
          headerRows: 1,
          keepWithHeaderRows: 1,
          dontBreakRows: true,
          widths: ['*', 82, 60, 72, 82],
          body: [
            ['ITEM', 'SKU', 'QTY', 'RATE', 'AMOUNT'].map((text, index) => ({
              text,
              bold: true,
              fontSize: 8,
              color: muted,
              characterSpacing: 0.5,
              alignment: index < 2 ? ('left' as const) : ('right' as const),
            })),
            ...items.map((item) => [
              item.stockName,
              { text: item.sku, color: muted },
              {
                text: [item.quantity, item.unit].filter(Boolean).join(' '),
                alignment: 'right' as const,
              },
              {
                text: formatStockCurrency(item.unitCost),
                color: muted,
                alignment: 'right' as const,
              },
              {
                text: formatStockCurrency(calculateStockOrderLineTotal(item)),
                bold: true,
                alignment: 'right' as const,
              },
            ]),
          ],
        },
        layout: {
          vLineWidth: () => 0,
          hLineWidth: (i) => (i === 0 ? 0 : i === 1 ? 1 : 0.5),
          hLineColor: (i) => (i === 1 ? '#CBD5E1' : border),
          paddingTop: () => 7,
          paddingBottom: () => 7,
          paddingLeft: (i) => (i === 0 ? 0 : 6),
          paddingRight: (i, node) =>
            i === (node.table.widths?.length ?? 0) - 1 ? 0 : 6,
        },
      },
      {
        unbreakable: true,
        margin: [0, 12, 0, 0],
        columns: [
          '',
          { width: 72, text: 'Total', color: muted, bold: true, fontSize: 11 },
          {
            width: 96,
            text: total,
            alignment: 'right',
            bold: true,
            fontSize: 12,
          },
        ],
      },
      ...(note
        ? [
            {
              unbreakable: true,
              marginTop: 22,
              stack: [
                {
                  text: 'NOTE',
                  color: muted,
                  bold: true,
                  fontSize: 7.5,
                  characterSpacing: 0.6,
                  marginBottom: 3,
                },
                { text: note, color: muted },
              ],
            },
          ]
        : []),
    ],
  };

  return createPdf(document);
}
