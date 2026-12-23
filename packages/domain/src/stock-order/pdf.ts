import pdfMake from 'pdfmake/build/pdfmake';
import fonts from 'pdfmake/build/vfs_fonts';
import type { TDocumentDefinitions } from 'pdfmake/interfaces';

import {
  calculateStockOrderLineTotal,
  calculateStockOrderTotals,
  formatStockCurrency,
  formatStockOrderDate,
  formatStockOrderStatus,
} from './format';
import type { StockOrderDocument } from './index';

pdfMake.addVirtualFileSystem(fonts);

const APXDENTA_ICON_SVG = `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="2" y="2" width="60" height="60" rx="16" fill="#4258EB" />
  <g transform="translate(10.8 11.2) scale(0.662)">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M32 13.5C27.2 13.5 24.4 7.8 17.8 7.8C10.4 7.8 6.4 14.4 7.1 23.8C7.9 34.4 12.5 46.2 16.3 53.5C17.8 56.3 22 56.3 23.5 53.4L26.7 46.4C28.2 44.8 30 44 32 44C34 44 35.8 44.8 37.3 46.4L40.5 53.4C42 56.3 46.2 56.3 47.7 53.5C51.5 46.2 56.1 34.4 56.9 23.8C57.6 14.4 53.6 7.8 46.2 7.8C39.6 7.8 36.8 13.5 32 13.5ZM32 19.8L21.8 41.2C21.4 42 22.1 42.9 23 42.6C25.9 41.5 29 40.9 32 40.9C35 40.9 38.1 41.5 41 42.6C41.9 42.9 42.6 42 42.2 41.2L32 19.8Z" fill="#FFFFFF" />
    <path d="M32 27L27.4 36.4C28.9 36 30.4 35.8 32 35.8C33.6 35.8 35.1 36 36.6 36.4L32 27Z" fill="#FFFFFF" />
  </g>
</svg>`;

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

  return pdfMake.createPdf(document);
}
