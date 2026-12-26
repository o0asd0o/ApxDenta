import { sql } from 'kysely';
import { jsonObjectFrom } from 'kysely/helpers/postgres';

import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetAllPatientsProps } from '../../get-all-patients';

type GetAllPatientsQueryParams = GetAllPatientsProps & {
  organizationId: string;
  staffId: string | null;
};

const normalizeRow = <
  T extends {
    lastVisit: Date | null;
    nextAppointment: Date | null;
    totalTreatments: number | string | null;
    completedTreatments: number | string | null;
  },
>(
  row: T,
) => ({
  ...row,
  lastVisit: row.lastVisit ? new Date(row.lastVisit) : null,
  nextAppointment: row.nextAppointment ? new Date(row.nextAppointment) : null,
  totalTreatments:
    row.totalTreatments === null ? null : Number(row.totalTreatments),
  completedTreatments:
    row.completedTreatments === null ? null : Number(row.completedTreatments),
});

export const getAllPatients = async (context: GetAllPatientsQueryParams) => {
  const {
    ctx: { db },
    input,
    organizationId,
    staffId,
  } = context;

  const now = new Date();

  let baseQuery = db
    .selectFrom('Patient')
    .selectAll('Patient')
    .where('Patient.organizationId', '=', organizationId)
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Reservation')
          .select([
            'Reservation.createdAt',
            'Reservation.initialTreatmentId',
            'Reservation.id',
          ])
          .whereRef('Reservation.patientId', '=', 'Patient.id')
          .where('Reservation.organizationId', '=', organizationId)
          .where('Reservation.isArchived', '=', false)
          .$if(Boolean(staffId), (qb) =>
            qb.where('Reservation.staffId', '=', staffId!),
          )
          .orderBy('Reservation.createdAt', 'desc')
          .limit(1),
      ).as('lastReservation'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.url'])
          .whereRef('File.id', '=', 'Patient.avatarId'),
      ).as('avatar'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Reservation as R')
          .innerJoin('Treatment', 'Treatment.id', 'R.initialTreatmentId')
          .select(['Treatment.name', 'Treatment.id'])
          .whereRef('R.patientId', '=', 'Patient.id')
          .where('R.organizationId', '=', organizationId)
          .where('Treatment.organizationId', '=', organizationId)
          .where('R.isArchived', '=', false)
          .$if(Boolean(staffId), (qb) => qb.where('R.staffId', '=', staffId!))
          .orderBy('R.createdAt', 'desc')
          .limit(1),
      ).as('lastTreatment'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('MedicalCheckup as c')
          .leftJoin('Reservation as r', 'r.id', 'c.reservationId')
          .select(['c.allergies', 'c.particularSickness'])
          .where((wb) =>
            wb.or([
              wb.and([
                wb('c.reservationId', 'is', null),
                wb('c.patientRefId', '=', wb.ref('Patient.id')),
              ]),
              wb.and([
                wb('r.organizationId', '=', organizationId),
                wb('r.patientId', '=', wb.ref('Patient.id')),
                wb.or([
                  wb('c.patientRefId', 'is', null),
                  wb('c.patientRefId', '=', wb.ref('Patient.id')),
                ]),
              ]),
            ]),
          )
          .orderBy(sql`case when c.status = 'LATEST' then 0 else 1 end`, 'asc')
          .orderBy('c.updatedAt', 'desc')
          .limit(1),
      ).as('safetyAlerts'),
    );

  if (input.isActive !== undefined) {
    baseQuery = baseQuery.where(
      'Patient.status',
      'in',
      input.isActive ? ['ACTIVE', 'NEW'] : ['INACTIVE'],
    );
  }

  if (input.search) {
    baseQuery = baseQuery.where((eb) => {
      const search = input.search?.toLowerCase();

      return eb.or([
        eb(db.fn('lower', ['Patient.firstName']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Patient.lastName']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Patient.email']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Patient.phoneNumber']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Patient.address']), 'like', `%${search}%`),
      ]);
    });
  }

  if (input.orderBy) {
    const { field, direction } = input.orderBy;
    baseQuery = baseQuery.orderBy(`Patient.${field}`, direction);
  } else {
    baseQuery = baseQuery.orderBy('Patient.createdAt', 'desc');
  }

  const query = staffId
    ? baseQuery
        .select((eb) =>
          eb
            .selectFrom('Reservation as r')
            .select('r.startTime')
            .whereRef('r.patientId', '=', 'Patient.id')
            .where('r.organizationId', '=', organizationId)
            .where('r.staffId', '=', staffId)
            .where('r.status', '=', 'DONE')
            .where('r.isArchived', '=', false)
            .orderBy('r.startTime', 'desc')
            .limit(1)
            .as('lastVisit'),
        )
        .select((eb) =>
          eb
            .selectFrom('Reservation as r')
            .select('r.startTime')
            .whereRef('r.patientId', '=', 'Patient.id')
            .where('r.organizationId', '=', organizationId)
            .where('r.staffId', '=', staffId)
            .where('r.status', 'in', ['PENDING', 'ENCOUNTER'])
            .where('r.startTime', '>', now)
            .where('r.isArchived', '=', false)
            .orderBy('r.startTime', 'asc')
            .limit(1)
            .as('nextAppointment'),
        )
        .select((eb) =>
          eb
            .selectFrom('Reservation as r')
            .select((eb2) => eb2.fn.countAll<number>().as('cnt'))
            .whereRef('r.patientId', '=', 'Patient.id')
            .where('r.organizationId', '=', organizationId)
            .where('r.staffId', '=', staffId)
            .where('r.isArchived', '=', false)
            .as('totalTreatments'),
        )
        .select((eb) =>
          eb
            .selectFrom('Reservation as r')
            .select((eb2) => eb2.fn.countAll<number>().as('cnt'))
            .whereRef('r.patientId', '=', 'Patient.id')
            .where('r.organizationId', '=', organizationId)
            .where('r.staffId', '=', staffId)
            .where('r.status', '=', 'DONE')
            .where('r.isArchived', '=', false)
            .as('completedTreatments'),
        )
        .where((eb) =>
          eb.exists(
            eb
              .selectFrom('Reservation')
              .select(sql`1`.as('one'))
              .whereRef('Reservation.patientId', '=', 'Patient.id')
              .where('Reservation.organizationId', '=', organizationId)
              .where('Reservation.staffId', '=', staffId)
              .where('Reservation.isArchived', '=', false),
          ),
        )
    : baseQuery.select([
        sql<Date | null>`null`.as('lastVisit'),
        sql<Date | null>`null`.as('nextAppointment'),
        sql<number | null>`null`.as('totalTreatments'),
        sql<number | null>`null`.as('completedTreatments'),
      ]);

  if (input.perPage) {
    const paged = await executeWithOffsetPagination(query, {
      page: input.page || 1,
      perPage: input.perPage,
      excludeTotalCount: input.excludeTotalCount,
    });

    return {
      ...paged,
      items: paged.items.map(normalizeRow),
    };
  }

  const items = (await query.execute()).map(normalizeRow);

  return {
    items,
    hasNextPage: false,
    hasPrevPage: false,
    endCursor: null,
    count: items.length,
  };
};

export type PatientListItem = Awaited<
  ReturnType<typeof getAllPatients>
>['items'][number];
