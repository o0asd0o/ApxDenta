import type {
  Content,
  TableCell,
  TDocumentDefinitions,
} from 'pdfmake/interfaces';

import { APXDENTA_ICON_SVG, createPdf } from '../pdf';
import {
  BILL_TYPE_LABELS,
  billDocumentTitle,
  formatBillMoney,
  formatBillTimestamp,
  formatShortReservationId,
} from './format';
import type { BillDocument } from './index';

const INK = '#0F172A';
const MUTED = '#64748B';
const BORDER = '#E2E8F0';
const HEADER_BORDER = '#CBD5E1';
const BRAND = '#4258EB';
const SUCCESS_TEXT = '#047857';
const UNPAID_TEXT = '#9A4212';

function buildItemRows(bill: BillDocument, showQty: boolean): TableCell[][] {
  const booking = bill.billType === 'RESERVATION_FEE';

  if (bill.items.length > 0) {
    return bill.items.map((item) => {
      const cents = Math.round(Number(item.amount) * 100);
      const showUnit = item.quantity > 1 && cents % item.quantity === 0;

      const subtitle = showUnit
        ? `${item.category} · ${formatBillMoney(cents / item.quantity / 100)} each`
        : item.category;

      const row: TableCell[] = [
        {
          stack: [
            { text: item.name, color: INK },
            { text: subtitle, color: MUTED, fontSize: 8.5, marginTop: 1 },
          ],
        },
      ];

      if (showQty) {
        row.push({
          text: String(item.quantity),
          alignment: 'center',
          color: INK,
        });
      }

      row.push({
        text: formatBillMoney(item.amount),
        alignment: 'right',
        bold: true,
        color: INK,
      });

      return row;
    });
  }

  const row: TableCell[] = [
    { text: BILL_TYPE_LABELS[bill.billType], color: INK },
  ];

  if (showQty) {
    row.push({
      text: booking ? '1' : '',
      alignment: 'center',
      color: INK,
    });
  }

  row.push({
    text: formatBillMoney(bill.amount),
    alignment: 'right',
    bold: true,
    color: INK,
  });

  return [row];
}

function buildPaymentSection(bill: BillDocument, timeZone?: string): Content {
  if (bill.status !== 'PAID') {
    return {
      text: `Reference Bill #${bill.id} when paying.`,
      color: MUTED,
      fontSize: 9,
      marginTop: 14,
    };
  }

  const method = bill.methodName ?? bill.paymentType ?? 'Paid';

  const rows: Content[] = [
    {
      text: 'PAYMENT DETAILS',
      color: MUTED,
      bold: true,
      fontSize: 7.5,
      characterSpacing: 0.6,
      marginBottom: 4,
    },
    {
      columns: [
        { text: method, bold: true, color: INK },
        {
          text: bill.paidAt ? formatBillTimestamp(bill.paidAt, timeZone) : '',
          alignment: 'right',
          color: MUTED,
          fontSize: 9,
        },
      ],
    },
  ];

  if (bill.tendered) {
    const change = Number(bill.tendered) - Number(bill.amount);

    rows.push(
      {
        marginTop: 4,
        columns: [
          { text: 'Received', color: MUTED },
          {
            text: formatBillMoney(bill.tendered),
            alignment: 'right',
            color: INK,
          },
        ],
      },
      {
        marginTop: 3,
        columns: [
          { text: 'Change', color: MUTED },
          {
            text: formatBillMoney(change),
            alignment: 'right',
            color: INK,
          },
        ],
      },
    );
  }

  return {
    unbreakable: true,
    marginTop: 14,
    stack: rows,
  };
}

export function buildBillPdfDefinition(
  bill: BillDocument,
  timeZone?: string,
): TDocumentDefinitions {
  const paid = bill.status === 'PAID';
  const booking = bill.billType === 'RESERVATION_FEE';
  const showQty = booking || bill.items.length > 0;
  const title = billDocumentTitle(bill);
  const clinic = bill.clinicName || 'ApxDenta';

  const clinicStack: Content[] = [
    { text: clinic, bold: true, fontSize: 11, color: INK },
  ];

  if (bill.clinicAddress) {
    clinicStack.push({
      text: bill.clinicAddress,
      fontSize: 8.5,
      color: MUTED,
      marginTop: 2,
    });
  }

  const patientStack: Content[] = [
    {
      text: 'PATIENT',
      color: MUTED,
      bold: true,
      fontSize: 7.5,
      characterSpacing: 0.6,
      marginBottom: 3,
    },
    { text: bill.patient, fontSize: 10.5, bold: true, color: INK },
  ];

  if (bill.address) {
    patientStack.push({
      text: bill.address,
      color: MUTED,
      fontSize: 9,
      marginTop: 2,
    });
  }

  const headerCells: TableCell[] = [
    {
      text: 'ITEM',
      bold: true,
      fontSize: 8,
      color: MUTED,
      characterSpacing: 0.5,
      alignment: 'left',
    },
  ];

  if (showQty) {
    headerCells.push({
      text: 'QTY',
      bold: true,
      fontSize: 8,
      color: MUTED,
      characterSpacing: 0.5,
      alignment: 'center',
    });
  }

  headerCells.push({
    text: 'AMOUNT',
    bold: true,
    fontSize: 8,
    color: MUTED,
    characterSpacing: 0.5,
    alignment: 'right',
  });

  const widths: (string | number)[] = showQty ? ['*', 56, 110] : ['*', 110];

  return {
    info: {
      title,
      creationDate: new Date(bill.createdAt),
    },
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 48],
    defaultStyle: { fontSize: 9.5, color: INK, lineHeight: 1.3 },
    footer: (page, pages) => ({
      columns: [
        { text: `${clinic} · ${title}` },
        { text: `${page} / ${pages}`, alignment: 'right' },
      ],
      margin: [40, 12, 40, 0],
      color: MUTED,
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
          { stack: clinicStack },
          {
            width: 'auto',
            alignment: 'right',
            stack: [
              { text: title, bold: true, fontSize: 16, color: INK },
              {
                text: paid ? 'PAID' : 'UNPAID',
                bold: true,
                fontSize: 8,
                characterSpacing: 0.6,
                color: paid ? SUCCESS_TEXT : UNPAID_TEXT,
                marginTop: 3,
              },
            ],
          },
        ],
        marginBottom: 16,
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
            lineColor: BORDER,
          },
        ],
        marginBottom: 16,
      },
      {
        columnGap: 16,
        columns: [
          { stack: patientStack },
          {
            width: '45%',
            alignment: 'right',
            stack: [
              {
                text: 'RESERVATION',
                color: MUTED,
                bold: true,
                fontSize: 7.5,
                characterSpacing: 0.6,
                marginBottom: 3,
              },
              {
                text: formatShortReservationId(bill.reservationId),
                fontSize: 10.5,
                bold: true,
                color: INK,
              },
              {
                text: formatBillTimestamp(bill.createdAt, timeZone),
                color: MUTED,
                fontSize: 9,
                marginTop: 2,
              },
            ],
          },
        ],
        marginBottom: 20,
      },
      {
        table: {
          headerRows: 1,
          keepWithHeaderRows: 1,
          dontBreakRows: true,
          widths,
          body: [headerCells, ...buildItemRows(bill, showQty)],
        },
        layout: {
          vLineWidth: () => 0,
          hLineWidth: (i) => (i === 0 ? 0 : i === 1 ? 1 : 0.5),
          hLineColor: (i) => (i === 1 ? HEADER_BORDER : BORDER),
          paddingTop: () => 8,
          paddingBottom: () => 8,
          paddingLeft: (i) => (i === 0 ? 0 : 6),
          paddingRight: (i, node) =>
            i === (node.table.widths?.length ?? 0) - 1 ? 0 : 6,
        },
      },
      {
        unbreakable: true,
        marginTop: 14,
        columns: [
          {
            text: paid ? 'Total paid' : 'Total due',
            bold: true,
            fontSize: 10.5,
            color: INK,
          },
          {
            width: 'auto',
            text: formatBillMoney(bill.amount),
            alignment: 'right',
            bold: true,
            fontSize: 13,
            color: BRAND,
          },
        ],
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
            lineColor: BORDER,
          },
        ],
        marginTop: 12,
      },
      buildPaymentSection(bill, timeZone),
    ],
  };
}

export function renderBillPdf(bill: BillDocument, timeZone?: string) {
  return createPdf(buildBillPdfDefinition(bill, timeZone));
}
