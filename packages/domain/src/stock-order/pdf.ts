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

export function renderStockOrderPdf(
  order: StockOrderDocument,
  timeZone?: string,
) {
  const { orderNumber, vendor, items, note } = order;
  const date = formatStockOrderDate(order.createdAt, timeZone);
  const status = formatStockOrderStatus(order, timeZone);
  const { subtotal } = calculateStockOrderTotals(items);
  const muted = '#57647A';
  const total = formatStockCurrency(subtotal);
  const document: TDocumentDefinitions = {
    // Stable metadata keeps retries of the same email attachment identical.
    info: {
      title: `Stock order ${orderNumber}`,
      creationDate: new Date(order.createdAt),
    },
    pageSize: 'A4',
    pageMargins: [40, 44, 40, 52],
    defaultStyle: { fontSize: 10, color: '#142036', lineHeight: 1.2 },
    footer: (page, pages) => ({
      columns: [
        { text: `#${orderNumber}` },
        { text: `${page} / ${pages}`, alignment: 'right' },
      ],
      margin: [40, 12, 40, 0],
      color: muted,
      fontSize: 9,
    }),
    content: [
      { text: 'Stock order', color: '#4055D7', bold: true, marginBottom: 5 },
      {
        columns: [
          { text: `#${orderNumber}`, bold: true, fontSize: 19 },
          {
            width: 'auto',
            text: status,
            color: muted,
            alignment: 'right',
            marginTop: 6,
          },
        ],
        marginBottom: 22,
      },
      {
        columns: [
          {
            stack: [
              {
                text: vendor?.name ?? '—',
                fontSize: 12,
                bold: true,
                color: '#142036',
                marginBottom: 3,
              },
              ...[
                vendor?.contactPerson,
                vendor?.address,
                [vendor?.contactNumber, vendor?.email]
                  .filter(Boolean)
                  .join('  ·  '),
              ].filter((value): value is string => !!value),
            ],
          },
          { width: 'auto', text: date, alignment: 'right' },
        ],
        color: muted,
        columnGap: 16,
        marginBottom: 22,
      },
      {
        table: {
          headerRows: 1,
          keepWithHeaderRows: 1,
          dontBreakRows: true,
          widths: ['*', 85, 63, 78, 84],
          body: [
            ['Product', 'SKU', 'Quantity', 'Unit cost', 'Total cost'].map(
              (text, index) => ({
                text,
                bold: true,
                fillColor: '#F3F5F9',
                alignment: index < 2 ? ('left' as const) : ('right' as const),
              }),
            ),
            ...items.map((item) => [
              item.stockName,
              { text: item.sku, color: muted },
              {
                text: [item.quantity, item.unit].filter(Boolean).join(' '),
                alignment: 'right' as const,
              },
              {
                text: formatStockCurrency(item.unitCost),
                alignment: 'right' as const,
              },
              {
                text: formatStockCurrency(calculateStockOrderLineTotal(item)),
                alignment: 'right' as const,
              },
            ]),
          ],
        },
        layout: {
          vLineWidth: () => 0,
          hLineWidth: (i) => (i === 0 ? 0 : 0.6),
          hLineColor: () => '#DFE4EB',
          paddingTop: () => 8,
          paddingBottom: () => 8,
          paddingLeft: () => 6,
          paddingRight: () => 6,
        },
      },
      {
        unbreakable: true,
        margin: [0, 14, 6, 0],
        stack: [
          {
            columns: [
              '',
              { width: 96, text: 'Subtotal' },
              { width: 90, text: total, alignment: 'right' },
            ],
            color: muted,
          },
          {
            columns: [
              '',
              { width: 96, text: 'Total' },
              { width: 90, text: total, alignment: 'right' },
            ],
            fontSize: 12,
            bold: true,
            marginTop: 9,
          },
        ],
      },
      ...(note
        ? [
            { text: 'Note', bold: true, marginTop: 22, marginBottom: 4 },
            { text: note, color: muted },
          ]
        : []),
    ],
  };

  return pdfMake.createPdf(document);
}
