import { createExpenseCategorySchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { resolveOrCreateExpenseCategory } from './db-operations/_shared/expense-categories';

export const inputSchema = createExpenseCategorySchema;

export type CreateExpenseCategoryParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export const handler = async ({ ctx, input }: CreateExpenseCategoryParams) => {
  const access = await getAccess(ctx, 'create');

  const data = await resolveOrCreateExpenseCategory(
    access.db,
    access.organizationId,
    input.name,
  );

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
