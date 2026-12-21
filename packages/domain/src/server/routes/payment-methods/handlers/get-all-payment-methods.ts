import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getPaymentMethodAccess } from './db-operations/queries/get-access.query';
import { getAllPaymentMethodsQuery } from './db-operations/queries/get-all-payment-methods.query';

const inputSchema = z.object({}).optional();

export type GetAllPaymentMethodsProps = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx }: GetAllPaymentMethodsProps) => {
  const access = await getPaymentMethodAccess(ctx, 'view');
  const data = await getAllPaymentMethodsQuery(access);

  return {
    status: 'SUCCESS' as const,
    data,
    endCursor: null,
    count: 1 + data.bankAccounts.length,
  };
};

export { handler, inputSchema };
