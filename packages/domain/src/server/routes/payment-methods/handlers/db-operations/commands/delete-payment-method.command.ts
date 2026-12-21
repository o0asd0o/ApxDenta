import { TRPCError } from '@trpc/server';

import * as errors from '@/server/common/errors';

import type { PaymentMethodAccess } from '../queries/get-access.query';

export async function deletePaymentMethodCommand(
  access: PaymentMethodAccess,
  input: { id: string },
) {
  const existing = await access.db
    .selectFrom('PaymentMethod')
    .where('id', '=', input.id)
    .where('organizationId', '=', access.organizationId)
    .select(['id', 'kind'])
    .executeTakeFirst();

  if (!existing) {
    throw errors.notFound('Payment method');
  }

  if (existing.kind === 'CASH') {
    throw errors.badRequest('cashCannotDelete', 'Cash cannot be deleted.');
  }

  const linkedBill = await access.db
    .selectFrom('Bill')
    .where('paymentMethodId', '=', existing.id)
    .select('id')
    .executeTakeFirst();

  if (linkedBill) {
    throw new TRPCError({
      code: 'CONFLICT',
      message:
        'This bank account has existing bills attached. Disable it instead of deleting.',
    });
  }

  const deleted = await access.db
    .deleteFrom('PaymentMethod')
    .where('id', '=', existing.id)
    .where('organizationId', '=', access.organizationId)
    .returning(['id'])
    .executeTakeFirst();

  if (!deleted) {
    throw errors.notFound('Payment method');
  }

  return deleted;
}
