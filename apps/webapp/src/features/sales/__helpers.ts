import type { IssueBillInput, SalesInput } from '@repo/schemas';

import { money, timestamp } from '../accounts/__helpers';
import type { TreatmentOption } from '../reservations/components/__types';
import type { Candidate, Bill, Sale, Line } from './__types';

export const fee = {
  RESERVATION_FEE: 'Booking fee',
  TREATMENT_FEE: 'Treatment',
};

export const shortId = (id: string) => '#' + id.slice(0, 8).toUpperCase();

export const lineTotal = (lines: Line[]) =>
  lines.reduce((sum, line) => sum + Math.round(Number(line.amount) * 100), 0) /
  100;

export const grid =
  'grid grid-cols-[1.1fr_1.6fr_.8fr_1.2fr_1.1fr_1.1fr_2rem] items-center gap-3 px-3';

export const field =
  'mt-1 block min-h-10 w-full min-w-0 rounded-lg border border-border bg-white px-3 py-2 text-sm focus:border-primary';

export const columns: Record<SalesInput['sort'], string> = {
  reservationId: 'Reservation ID',
  patient: 'Patient',
  count: 'Bills paid',
  date: 'Reservation date',
  amount: 'Total amount',
  paid: 'Payment',
};

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function exportSales(rows: Sale[], received: boolean) {
  const lines = [
    [
      'Reservation ID',
      'Patient',
      received ? 'Latest payment' : 'Reservation date',
      'Bill ID',
      'Fee',
      'Amount (PHP)',
      'Status',
    ],
    ...rows.flatMap((row) =>
      row.bills.map((bill) => [
        row.reservationId,
        row.patient,
        timestamp(row.date),
        String(bill.id),
        fee[bill.billType],
        bill.amount,
        bill.status,
      ]),
    ),
  ];

  const csv = lines
    .map((line) =>
      line
        .map((value) => {
          const safe = /^[\s]*[=+@-]/.test(value) ? "'" + value : value;

          return '"' + safe.replaceAll('"', '""') + '"';
        })
        .join(','),
    )
    .join('\r\n');

  download(
    new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }),
    received ? 'payments.csv' : 'bills.csv',
  );
}

export function documentFor(bill: Bill, action: 'print' | 'download') {
  const title = (bill.status === 'PAID' ? 'Receipt' : 'Bill') + ' #' + bill.id;

  const lines = [
    title,
    '',
    bill.patient,
    bill.address,
    'Reservation ' + shortId(bill.reservationId),
    timestamp(bill.createdAt),
    '',
    fee[bill.billType],
    ...bill.items.map(
      (item) =>
        item.category +
        ' · ' +
        item.name +
        ' × ' +
        item.quantity +
        '   ' +
        money(item.amount, true),
    ),
    '',
    'Total   ' + money(bill.amount, true),
    bill.status,
  ];

  if (bill.paidAt)
    lines.push(
      timestamp(bill.paidAt),
      bill.methodName ?? bill.paymentType ?? '',
    );

  if (bill.tendered)
    lines.push(
      'Received   ' + money(bill.tendered, true),
      'Change   ' + money(Number(bill.tendered) - Number(bill.amount), true),
    );
  const doc = document.implementation.createHTMLDocument(title);
  const charset = doc.createElement('meta');
  charset.setAttribute('charset', 'utf-8');
  doc.head.prepend(charset);
  const body = doc.createElement('pre');
  body.style.cssText =
    'white-space:pre-wrap;overflow-wrap:anywhere;font:16px/1.65 system-ui;max-width:32rem;margin:2rem auto';
  body.textContent = lines.join('\n');
  doc.body.append(body);

  if (action === 'download') {
    download(
      new Blob([doc.documentElement.outerHTML], {
        type: 'text/html;charset=utf-8',
      }),
      title + '.html',
    );

    return;
  }

  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  frame.onload = () => {
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 60000);
  };

  frame.srcdoc = doc.documentElement.outerHTML;
  document.body.append(frame);
}

export function defaultType(visit?: Candidate): IssueBillInput['billType'] {
  if (visit?.issuedTypes.includes('TREATMENT_FEE')) return 'RESERVATION_FEE';

  return visit?.status === 'DONE' ||
    visit?.issuedTypes.includes('RESERVATION_FEE')
    ? 'TREATMENT_FEE'
    : 'RESERVATION_FEE';
}

export function treatmentLine(treatment: TreatmentOption, quantity = 1): Line {
  const cents = Math.round(treatment.pricePerDuration * 100);

  return {
    category: 'Treatment',
    treatmentId: treatment.id,
    name: treatment.name,
    quantity,
    amount: ((cents * quantity) / 100).toFixed(2),
  };
}

export function bothIssued(types: Candidate['issuedTypes']) {
  return types.includes('TREATMENT_FEE') && types.includes('RESERVATION_FEE');
}

export function feeOptions(visit?: Candidate) {
  return (Object.keys(fee) as IssueBillInput['billType'][]).map((value) => ({
    value,
    label: fee[value],
    disabled: visit?.issuedTypes.includes(value),
  }));
}
