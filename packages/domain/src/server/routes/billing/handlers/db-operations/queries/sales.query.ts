import type { SalesInput } from '@repo/schemas';
import { sql } from 'kysely';

import type { BillStatus, BillType } from '@/db';
import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import {
  getAverageDuration,
  getStartingPrice,
} from '@/server/routes/treatments/handlers/db-operations/queries/get-all-treatments.query';

const patient = sql<string>`concat_ws(' ',p."firstName",p."lastName")`;

export function reservations({ db, organizationId }: Access, search: string) {
  const term = '%' + search.replace(/^#/, '') + '%';

  return db
    .selectFrom('Reservation as r')
    .innerJoin('Patient as p', 'p.id', 'r.patientId')
    .where('p.organizationId', '=', organizationId)
    .where('r.organizationId', '=', organizationId)
    .$if(Boolean(search), (qb) =>
      qb.where((eb) =>
        eb.or([eb('r.id', 'ilike', term), eb(patient, 'ilike', term)]),
      ),
    )
    .select(['r.id as reservationId', patient.as('patient')]);
}

type Summary = {
  id: number;
  amount: string;
  status: BillStatus;
  billType: BillType;
};

export async function sales(access: Access, input: SalesInput) {
  const { db, organizationId } = access;
  const date = input.received ? 'b.paidAt' : 'r.startTime';

  let base = reservations(access, input.search)
    .innerJoin('Bill as b', 'b.reservationId', 'r.id')
    .innerJoin('Asset as a', 'a.id', 'b.assetId')
    .where('a.organizationId', '=', organizationId);

  if (input.received) base = base.where('b.status', '=', 'PAID');

  if (input.from) base = base.where(date, '>=', input.from);

  if (input.until) base = base.where(date, '<', input.until);

  const grouped = base
    .leftJoin('File as f', 'f.id', 'p.avatarId')
    .groupBy(['r.id', 'p.id', 'f.id'])
    .select([
      'f.url as avatar',
      sql<Date>`max(${sql.ref(date)})`.as('date'),
      sql<number>`count(*)::int`.as('count'),
      sql<number>`count(*) filter(where b.status='PAID')::int`.as('paid'),
      sql<string>`sum(round(b.amount::numeric,2))`.as('amount'),
      sql<
        Summary[]
      >`json_agg(json_build_object('id',b.id,'billType',b."billType",'amount',round(b.amount::numeric,2)::text,'status',b.status) order by b.id)`.as(
        'bills',
      ),
    ]);

  const [data, total] = await Promise.all([
    db
      .selectFrom(grouped.as('sales'))
      .selectAll()
      .orderBy(
        input.sort === 'paid' ? sql<number>`paid::numeric / count` : input.sort,
        input.direction,
      )
      .orderBy('reservationId')
      .limit(input.perPage)
      .offset((input.page - 1) * input.perPage)
      .execute(),
    base
      .clearSelect()
      .select(sql<number>`count(distinct r.id)::int`.as('count'))
      .executeTakeFirstOrThrow(),
  ]);

  return {
    data,
    count: total.count,
    canCreate: access.canCreate,
    canUpdate: access.canUpdate,
  };
}

export async function totals(
  { db, organizationId }: Access,
  from: Date,
  until: Date,
) {
  return db
    .selectFrom('Bill as b')
    .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
    .innerJoin('Asset as a', 'a.id', 'b.assetId')
    .where('r.organizationId', '=', organizationId)
    .where('a.organizationId', '=', organizationId)
    .where('b.status', '=', 'PAID')
    .where('b.paidAt', '>=', from)
    .where('b.paidAt', '<', until)
    .select([
      sql<string>`coalesce(sum(round(b.amount::numeric,2)),0)`.as('revenue'),
      sql<
        string | null
      >`case when count(*)=count("directCost") then coalesce(sum(round(b.amount::numeric,2)-"directCost"),0) end`.as(
        'profit',
      ),
    ])
    .executeTakeFirstOrThrow();
}

export function candidates(access: Access, search: string) {
  return reservations(access, search)
    .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
    .where('t.organizationId', '=', access.organizationId)
    .where('r.isArchived', '=', false)
    .where('r.status', 'not in', ['CANCELLED', 'NO_SHOW'])
    .select([
      'r.startTime',
      't.name as treatment',
      'r.status',
      sql<
        BillType[]
      >`array(select b."billType"::text from "Bill" b where b."reservationId" = r.id)`.as(
        'issuedTypes',
      ),
    ])
    .orderBy('r.startTime', 'desc')
    .limit(30)
    .execute();
}

export function treatmentOptions(
  { db, organizationId }: Access,
  visit: { initialTreatmentId: string; staffId: string },
) {
  return db
    .selectFrom('Treatment')
    .where('Treatment.organizationId', '=', organizationId)
    .where((eb) =>
      eb.or([
        eb('Treatment.id', '=', visit.initialTreatmentId),
        eb.and([
          eb('Treatment.isArchived', '=', false),
          eb('Treatment.status', 'in', ['FINALIZED', 'SAMPLE']),
          eb.exists(
            eb
              .selectFrom('_StaffAssignedTreatment')
              .select('id')
              .whereRef('B', '=', 'Treatment.id')
              .where('A', '=', visit.staffId),
          ),
        ]),
      ]),
    )
    .select([
      'Treatment.id',
      'Treatment.name',
      'Treatment.duration',
      'Treatment.pricePerDuration',
    ])
    .select((eb) => getAverageDuration(eb).as('averageDuration'))
    .select((eb) => getStartingPrice(eb).as('startingPrice'))
    .orderBy('Treatment.name');
}
