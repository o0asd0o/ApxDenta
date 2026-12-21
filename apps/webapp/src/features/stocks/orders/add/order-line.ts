import type { StockOrderItemInput } from '@repo/schemas';

export type OrderLine = StockOrderItemInput & {
  id: string;
  imageUrl?: string | null;
};
