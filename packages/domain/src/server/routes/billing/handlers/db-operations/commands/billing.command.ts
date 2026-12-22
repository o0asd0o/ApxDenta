import { terminalPayment } from '@repo/schemas';
import type { IssueBillInput, PayBillInput, CommentInput } from '@repo/schemas';
import { sql } from 'kysely';

import * as errors from '@/server/common/errors';
import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

import { reservations, treatmentOptions } from '../queries/sales.query';

export async function issueBill(access: Access, input: IssueBillInput) {
  const { db, organizationId } = access;
  const { reservationId, assetId, billType, amount, directCost, items } = input;

  return db.transaction().execute(async (tx) => {
    const visit = await reservations({ ...access, db: tx }, '')
      .where('r.id', '=', reservationId)
      .where('r.isArchived', '=', false)
      .where('r.status', 'not in', ['CANCELLED', 'NO_SHOW'])
      .select(['r.initialTreatmentId', 'r.staffId'])
      .forUpdate('r')
      .executeTakeFirst();

    if (!visit) throw errors.notFound('Reservation');

    const account = await tx
      .selectFrom('Asset')
      .where('id', '=', assetId)
      .where('organizationId', '=', organizationId)
      .where('isActive', '=', true)
      .select('id')
      .forShare()
      .executeTakeFirst();

    if (!account)
      throw errors.invalid('Account', 'Select an active clinic account.');

    const existing = await tx
      .selectFrom('Bill')
      .where('reservationId', '=', reservationId)
      .where('billType', '=', billType)
      .select('id')
      .executeTakeFirst();

    if (existing)
      throw errors.invalid(
        'Bill',
        'This fee has already been billed for this reservation.',
      );

    if (items) {
      const treatments = items.filter((item) => item.category === 'Treatment');
      const ids = treatments.map((item) => item.treatmentId ?? '');

      if (ids[0] !== visit.initialTreatmentId)
        throw errors.invalid(
          'Treatment',
          'Include the reservation treatment first.',
        );

      const catalog = await treatmentOptions({ ...access, db: tx }, visit)
        .where('Treatment.id', 'in', ids)
        .clearSelect()
        .select(['Treatment.id', 'Treatment.name'])
        .execute();

      const names = new Map(catalog.map((item) => [item.id, item.name]));

      if (
        treatments.some(
          (item) => names.get(item.treatmentId ?? '') !== item.name,
        )
      )
        throw errors.invalid(
          'Treatment',
          'Treatment changed. Reopen the bill and review your selection.',
        );
    }

    return tx
      .insertInto('Bill')
      .values({
        reservationId,
        assetId,
        billType,
        amount: Number(amount),
        directCost,
        items: items ? JSON.stringify(items) : null,
        status: 'UNPAID',
      })
      .returning('id')
      .executeTakeFirstOrThrow();
  });
}

export async function addHistory(
  access: Access,
  input: PayBillInput | CommentInput,
  actorName: string,
) {
  const { db, organizationId, staffId } = access;
  const { billId } = input;

  return db.transaction().execute(async (tx) => {
    const bill = await reservations({ ...access, db: tx }, '')
      .innerJoin('Bill as b', 'b.reservationId', 'r.id')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('a.organizationId', '=', organizationId)
      .where('b.id', '=', billId)
      .select(['b.status', 'b.amount'])
      .forUpdate('b')
      .executeTakeFirst();

    if (!bill) throw errors.notFound('Bill');

    const event = {
      billId,
      organizationId,
      reservationId: bill.reservationId,
      staffId,
      actorName,
    };

    if ('description' in input) {
      if (input.replyToId) {
        const parent = await tx
          .selectFrom('BillHistory')
          .where('organizationId', '=', organizationId)
          .where('billId', '=', billId)
          .where('id', '=', input.replyToId)
          .where('type', '=', 'COMMENT')
          .select('id')
          .executeTakeFirst();

        if (!parent) throw errors.notFound('Comment');
      }

      return tx
        .insertInto('BillHistory')
        .values({
          ...event,
          type: 'COMMENT',
          description: input.description,
          replyToId: input.replyToId,
        })
        .returning('id')
        .executeTakeFirstOrThrow();
    }

    if (bill.status !== 'UNPAID')
      throw errors.invalid('Bill', 'This bill has already been paid.');
    const { methodId, assetId, tendered, note } = input;

    const method =
      methodId === terminalPayment.id
        ? terminalPayment
        : await tx
            .selectFrom('PaymentMethod')
            .where('organizationId', '=', organizationId)
            .where('id', '=', methodId)
            .where('isActive', '=', true)
            .where('currency', '=', 'PHP')
            .select(['kind', 'name', 'assetId'])
            .forShare()
            .executeTakeFirst();

    if (
      !method ||
      method.kind === 'GATEWAY' ||
      (method.assetId && method.assetId !== assetId)
    )
      throw errors.invalid(
        'Method',
        'Check the payment method and linked account.',
      );
    const amount = bill.amount.toFixed(2);

    if (
      !(Number(amount) > 0) ||
      Number(tendered) < Number(amount) ||
      (method.kind !== 'CASH' && Number(tendered) !== Number(amount))
    )
      throw errors.invalid('Payment', 'Check the amount received.');
    const paidAt = new Date();

    const account = await tx
      .updateTable('Asset')
      .where('organizationId', '=', organizationId)
      .where('id', '=', assetId)
      .where('isActive', '=', true)
      .set({
        currentAmount: sql<string>`"currentAmount"+${amount}::numeric`,
        updatedAt: paidAt,
      })
      .returning('id')
      .executeTakeFirst();

    if (!account)
      throw errors.invalid('Account', 'Select an active clinic account.');
    await tx
      .updateTable('Bill')
      .where('id', '=', billId)
      .set({
        assetId,
        status: 'PAID',
        paidAt,
        tendered,
        paymentMethodId: method.kind === 'CREDIT_CARD' ? null : methodId,
        methodName: method.name,
        paymentType:
          method.kind === 'BANK_ACCOUNT' ? 'BANK_TRANSFER' : method.kind,
      })
      .execute();

    return tx
      .insertInto('BillHistory')
      .values({
        ...event,
        type: 'PAYMENT',
        createdAt: paidAt,
        description: note || null,
      })
      .returning('id')
      .executeTakeFirstOrThrow();
  });
}
