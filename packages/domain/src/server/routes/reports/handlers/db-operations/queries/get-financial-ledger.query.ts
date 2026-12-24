import { sql } from 'kysely';

import { roundMoney } from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetFinancialLedgerInput } from '../../get-financial-ledger';
import type { ReportAccess } from './get-report-access.query';

type Params = {
  access: ReportAccess;
  input: GetFinancialLedgerInput;
};

export const getFinancialLedger = async ({ access, input }: Params) => {
  const { db, organizationId } = access;
  const { from, until, search, status } = input;
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 10;
  const billDate = sql`coalesce(b."paidAt", b."createdAt")`;

  let query = db
    .selectFrom('Bill as b')
    .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
    .innerJoin('Patient as p', 'p.id', 'r.patientId')
    .innerJoin('Staff as s', 's.id', 'r.staffId')
    .innerJoin('Asset as a', 'a.id', 'b.assetId')
    .where('r.organizationId', '=', organizationId)
    .where('a.organizationId', '=', organizationId)
    .where(sql<boolean>`${billDate} >= ${from} and ${billDate} < ${until}`);

  if (status) {
    query = query.where('b.status', '=', status);
  }

  if (search?.trim()) {
    const raw = search.trim().replace(/^#/, '');
    const term = `%${raw}%`;
    query = query.where((eb) =>
      eb.or([
        eb(
          sql<string>`concat_ws(' ', p."firstName", p."lastName")`,
          'ilike',
          term,
        ),
        eb(
          sql<string>`concat_ws(' ', s."firstName", s."lastName")`,
          'ilike',
          term,
        ),
        eb(sql<string>`b.id::text`, 'ilike', term),
      ]),
    );
  }

  const orderedQuery = query
    .select([
      'b.id',
      'b.reservationId',
      'b.billType',
      'b.amount',
      'b.directCost',
      'b.status',
      'b.createdAt',
      'b.paidAt',
      'b.methodName',
      'b.paymentType',
      'a.name as accountName',
      sql<string>`concat_ws(' ', p."firstName", p."lastName")`.as(
        'patientName',
      ),
      sql<string>`concat_ws(' ', s."firstName", s."lastName")`.as('doctorName'),
    ])
    .orderBy(sql`coalesce(b."paidAt", b."createdAt")`, 'desc')
    .orderBy('b.id', 'desc');

  const paged = await executeWithOffsetPagination(orderedQuery, {
    page,
    perPage,
    excludeTotalCount: input.excludeTotalCount,
  });

  return {
    ...paged,
    items: paged.items.map((row) => ({
      id: row.id,
      reservationId: row.reservationId,
      date: row.paidAt ?? row.createdAt,
      patientName: row.patientName,
      doctorName: row.doctorName,
      billType: row.billType,
      paymentMethod: row.methodName ?? row.paymentType ?? 'Not settled',
      accountName: row.accountName,
      amount: roundMoney(Number(row.amount)),
      directCost:
        row.directCost !== null ? roundMoney(Number(row.directCost)) : null,
      status: row.status,
    })),
  };
};
