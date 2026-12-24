import type { PayEquipmentPurchaseInput } from '@repo/schemas';
import { sql } from 'kysely';

import * as errors from '@/server/common/errors';
import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

export async function payEquipmentPurchaseCommand(
  access: Access,
  input: PayEquipmentPurchaseInput,
) {
  const { db, organizationId, userId, staffId } = access;

  return db.transaction().execute(async (tx) => {
    const equipment = await tx
      .selectFrom('Peripheral')
      .select(['id', 'isActive', 'paidAt', 'price', 'quantity'])
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!equipment) throw errors.notFound('Peripheral', { id: input.id });

    if (!equipment.isActive) {
      throw errors.invalid('Peripheral', 'Archived equipment cannot be paid.');
    }

    if (equipment.paidAt) {
      throw errors.invalid(
        'Peripheral',
        'This equipment purchase has already been paid.',
      );
    }

    const unitPriceCents = Math.round(equipment.price * 100);
    const totalAmount = (unitPriceCents * equipment.quantity) / 100;

    if (!(totalAmount > 0)) {
      throw errors.invalid(
        'Peripheral',
        'Equipment total must be greater than zero to record payment.',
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
      .updateTable('Peripheral')
      .set({
        paidAt,
        assetId: input.assetId,
        paidByUserId: userId,
        paidByStaffId: staffId,
        paymentReference: input.paymentReference?.trim() || null,
        updatedAt: paidAt,
      })
      .where('id', '=', equipment.id)
      .where('organizationId', '=', organizationId)
      .returning(['id', 'sku', 'name', 'paidAt', 'assetId', 'paymentReference'])
      .executeTakeFirstOrThrow();
  });
}
