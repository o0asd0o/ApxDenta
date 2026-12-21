import { sql } from 'kysely';

import * as errors from '@/server/common/errors';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { Access } from './get-access.query';

export async function getAsset(
  { db, organizationId }: Access,
  { id, page }: { id: string; page: number },
) {
  const account = await db
    .selectFrom('Asset as a')
    .leftJoin('user as u', 'u.id', 'a.userId')
    .leftJoin('Staff as s', (j) =>
      j
        .onRef('s.id', '=', 'a.staffId')
        .on('s.organizationId', '=', organizationId),
    )
    .where('a.organizationId', '=', organizationId)
    .where('a.id', '=', id)
    .select([
      'a.id',
      'a.name',
      'a.description',
      'a.currentAmount',
      'a.icon',
      'a.color',
      'a.isActive',
      'a.createdAt',
      'a.openingAmount',
      sql<
        string | null
      >`coalesce(u.name, nullif(concat_ws(' ',s."firstName",s."lastName"),''))`.as(
        'creator',
      ),
    ])
    .executeTakeFirst();

  if (!account) throw errors.notFound('Account');

  const transfers = db
    .selectFrom('AssetTransfer as t')
    .innerJoin('Asset as src', 'src.id', 't.fromAssetId')
    .innerJoin('Asset as dest', 'dest.id', 't.toAssetId')
    .leftJoin('user as u', 'u.id', 't.userId')
    .leftJoin('Staff as s', (j) =>
      j
        .onRef('s.id', '=', 't.staffId')
        .on('s.organizationId', '=', organizationId),
    )
    .where('t.organizationId', '=', organizationId)
    .where('src.organizationId', '=', organizationId)
    .where('dest.organizationId', '=', organizationId)
    .where((eb) =>
      eb.or([eb('t.fromAssetId', '=', id), eb('t.toAssetId', '=', id)]),
    )
    .select([
      't.id',
      't.createdAt',
      't.amount',
      't.note',
      sql<'account' | 'bill'>`'account'::text`.as('targetType'),
      sql<string>`case when src.id = ${id} then dest.id else src.id end`.as(
        'targetId',
      ),
      sql<string>`case when src.id = ${id} then 'Sent to' else 'Received from' end`.as(
        'label',
      ),
      sql<string>`case when src.id = ${id} then dest.name else src.name end`.as(
        'party',
      ),
      sql<
        string | null
      >`coalesce(u.name, nullif(concat_ws(' ',s."firstName",s."lastName"),''))`.as(
        'actor',
      ),
    ]);

  const payments = db
    .selectFrom('Bill as b')
    .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
    .leftJoinLateral(
      (eb) =>
        eb
          .selectFrom('BillHistory as h')
          .leftJoin('Staff as staff', (j) =>
            j
              .onRef('staff.id', '=', 'h.staffId')
              .on('staff.organizationId', '=', organizationId),
          )
          .where('h.organizationId', '=', organizationId)
          .whereRef('h.billId', '=', 'b.id')
          .where('h.type', '=', 'PAYMENT')
          .select([
            'h.createdAt',
            sql<
              string | null
            >`nullif(concat_ws(' ',staff."firstName",staff."lastName"),'')`.as(
              'actor',
            ),
          ])
          .orderBy('h.createdAt', 'desc')
          .orderBy('h.id')
          .limit(1)
          .as('payment'),
      (j) => j.onTrue(),
    )
    .where('r.organizationId', '=', organizationId)
    .where('b.assetId', '=', id)
    .where('b.status', '=', 'PAID')
    .select([
      sql<string>`concat('bill-',b.id)`.as('id'),
      sql<Date>`coalesce(payment."createdAt",b."createdAt")`.as('createdAt'),
      sql<string>`b.amount::numeric`.as('amount'),
      sql<string | null>`null::text`.as('note'),
      sql<'account' | 'bill'>`'bill'::text`.as('targetType'),
      sql<string>`b.id::text`.as('targetId'),
      sql<string>`case when b."billType" = 'TREATMENT_FEE' then 'Treatment payment from' else 'Booking fee from' end`.as(
        'label',
      ),
      sql<string>`concat('Bill #',b.id)`.as('party'),
      'payment.actor',
    ]);

  const history = await executeWithOffsetPagination(
    db
      .selectFrom(transfers.unionAll(payments).as('activity'))
      .selectAll()
      .orderBy('createdAt', 'desc')
      .orderBy('id', 'desc'),
    { page, perPage: 20, excludeTotalCount: true },
  );

  return { account, history };
}
