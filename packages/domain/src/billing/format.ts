export type BillDocumentStatus = 'UNPAID' | 'PAID';

export type BillDocumentType = 'RESERVATION_FEE' | 'TREATMENT_FEE';

export const BILL_TYPE_LABELS: Record<BillDocumentType, string> = {
  RESERVATION_FEE: 'Booking fee',
  TREATMENT_FEE: 'Treatment',
};

const PHP_FORMATTER = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
});

export function billDocumentTitle(bill: {
  id: number;
  status: BillDocumentStatus;
}) {
  return (bill.status === 'PAID' ? 'Receipt' : 'Bill') + ' #' + bill.id;
}

export function formatBillMoney(value: number | string) {
  return PHP_FORMATTER.format(Number(value));
}

export function formatBillTimestamp(date: Date, timeZone?: string) {
  return new Date(date).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  });
}

export function formatShortReservationId(id: string) {
  return '#' + id.slice(0, 8).toUpperCase();
}
