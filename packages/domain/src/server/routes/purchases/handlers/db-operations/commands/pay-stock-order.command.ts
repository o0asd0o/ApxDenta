import type { PayStockOrderInput } from '@repo/schemas';
import { sql } from 'kysely';

import * as errors from '@/server/common/errors';
import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

export async function payStockOrderCommand(
  access: Access,
  input: PayStockOrderInput,
) {
  const { db, organizationId, userId, staffId } = access;

  return db.transaction().execute(async (tx) => {
    const order = await tx
      .selectFrom('StockOrder')
      .select(['id', 'status', 'paidAt'])
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!order) throw errors.notFound('StockOrder', { id: input.id });

    if (order.status === 'CANCELLED') {
      throw errors.invalid(
        'StockOrder',
        'Cancelled stock orders cannot be paid.',
      );
    }

    if (order.paidAt) {
      throw errors.invalid(
        'StockOrder',
        'This stock order has already been paid.',
      );
    }

    const totalRow = await tx
      .selectFrom('StockOrderItem')
      .select(
        sql<string>`coalesce(sum(round("unitCost"::numeric, 2) * quantity), 0)`.as(
          'total',
        ),
      )
      .where('orderId', '=', order.id)
      .executeTakeFirstOrThrow();

    const totalAmount = Number(totalRow.total);

    if (!(totalAmount > 0)) {
      throw errors.invalid(
        'StockOrder',
        'Order total must be greater than zero to record payment.',
      );
    }

    const formattedTotal = totalAmount.toFixed(2);
    const paidAt = new Date();

    const account = await tx
      .selectFrom('Asset')
      .select(['id', 'isActive'])
      .where('organizationId', '=', organizationId)
      .where('id', '=', input.assetId)
      .forUpdate()
      .executeTakeFirst();

    if (!account || !account.isActive) {
      throw errors.invalid('Account', 'Select an active clinic account.');
    }

    const debited = await tx
      .updateTable('Asset')
      .set({
        currentAmount: sql<string>`"currentAmount" - ${formattedTotal}::numeric`,
        updatedAt: paidAt,
      })
      .where('organizationId', '=', organizationId)
      .where('id', '=', input.assetId)
      .where('currentAmount', '>=', formattedTotal)
      .returning('id')
      .executeTakeFirst();

    if (!debited) {
      throw errors.invalid(
        'Payment',
        'Insufficient funds in the selected clinic account.',
      );
    }

    return tx
      .updateTable('StockOrder')
      .set({
        paidAt,
        assetId: input.assetId,
        paidByUserId: userId,
        paidByStaffId: staffId,
        paymentReference: input.paymentReference?.trim() || null,
        updatedAt: paidAt,
      })
      .where('id', '=', order.id)
      .where('organizationId', '=', organizationId)
      .returning(['id', 'orderNumber', 'paidAt', 'assetId', 'paymentReference'])
      .executeTakeFirstOrThrow();
  });
}
