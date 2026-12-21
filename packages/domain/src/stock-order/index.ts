import type { StockOrderItemInput, StockOrderStatus } from '@repo/schemas';

export * from './format';

export type StockOrderDocument = {
  orderNumber: string;
  createdAt: Date;
  status: StockOrderStatus;
  sentAt: Date | null;
  cancelledAt: Date | null;
  vendor: {
    name: string;
    contactPerson: string | null;
    address: string | null;
    contactNumber: string | null;
    email: string | null;
  } | null;
  items: (Pick<
    StockOrderItemInput,
    'stockName' | 'sku' | 'quantity' | 'unitCost'
  > & {
    unit?: string | null;
  })[];
  note?: string | null;
};

export async function createStockOrderPdf(
  order: StockOrderDocument,
  timeZone?: string,
) {
  const { renderStockOrderPdf } = await import('./pdf');

  return renderStockOrderPdf(order, timeZone);
}
