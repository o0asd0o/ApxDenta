import type { BillDocumentStatus, BillDocumentType } from './format';

export * from './format';

export type BillDocumentItem = {
  category: string;
  name: string;
  quantity: number;
  amount: string;
};

export type BillDocument = {
  id: number;
  reservationId: string;
  patient: string;
  address: string | null;
  clinicName: string;
  clinicAddress: string | null;
  status: BillDocumentStatus;
  billType: BillDocumentType;
  amount: string;
  createdAt: Date;
  paidAt: Date | null;
  tendered: string | null;
  paymentType: string | null;
  methodName: string | null;
  items: BillDocumentItem[];
};

export async function createBillPdf(bill: BillDocument, timeZone?: string) {
  const { renderBillPdf } = await import('./pdf');

  return renderBillPdf(bill, timeZone);
}
