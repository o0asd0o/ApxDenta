import { billItems } from '@repo/schemas';

import * as errors from '@/server/common/errors';
import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

import { reservations } from './sales.query';

export async function bill(access: Access, billId: number) {
  const { db, organizationId } = access;

  const row = await reservations(access, '')
    .innerJoin('organization as clinic', 'clinic.id', 'r.organizationId')
    .innerJoin('Bill as b', 'b.reservationId', 'r.id')
    .innerJoin('Asset as a', 'a.id', 'b.assetId')
    .where('a.organizationId', '=', organizationId)
    .where('b.id', '=', billId)
    .select([
      'p.address',
      'clinic.name as clinicName',
      'clinic.address as clinicAddress',
      'a.name as account',
      'b.id',
      'b.assetId',
      'b.status',
      'b.amount',
      'b.billType',
      'b.createdAt',
      'b.paidAt',
      'b.tendered',
      'b.paymentType',
      'b.methodName',
      'b.items',
    ])
    .executeTakeFirst();

  if (!row) throw errors.notFound('Bill');

  const history = await db
    .selectFrom('BillHistory as h')
    .leftJoin('Staff as s', (j) =>
      j
        .onRef('s.id', '=', 'h.staffId')
        .on('s.organizationId', '=', organizationId),
    )
    .where('h.organizationId', '=', organizationId)
    .where('h.billId', '=', billId)
    .select([
      'h.id',
      'h.type',
      'h.createdAt',
      'h.description',
      'h.actorName',
      'h.replyToId',
      's.firstName',
      's.lastName',
    ])
    .orderBy('h.createdAt', 'desc')
    .execute();

  const items = billItems.safeParse(row.items);

  return {
    ...row,
    amount: row.amount.toFixed(2),
    items: items.success ? items.data : [],
    history,
    canUpdate: access.canUpdate,
  };
}
