import { sql } from 'kysely';

import type { DatabaseInstance } from '@/db';

import type { Scope } from './access.query';

export const clinicDay = (date: Date) =>
  date.toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });

export function catalog(db: DatabaseInstance, organizationId: string) {
  return db
    .selectFrom('Treatment as t')
    .innerJoin('_StaffAssignedTreatment as a', 'a.B', 't.id')
    .innerJoin('Staff as s', 's.id', 'a.A')
    .where('t.organizationId', '=', organizationId)
    .where('t.isArchived', '=', false)
    .where('t.status', '=', 'FINALIZED')
    .where('t.duration', '>', 0)
    .where('s.organizationId', '=', organizationId)
    .where('s.status', '=', 'ACTIVE')
    .where('s.type', '=', 'DOCTOR')
    .where('s.isArchived', '=', false)
    .where((eb) =>
      eb.exists(
        eb
          .selectFrom('_TreatmentPeripheralSets as x')
          .innerJoin('PeripheralSet as p', 'p.id', 'x.A')
          .whereRef('x.B', '=', 't.id')
          .where('p.organizationId', '=', organizationId)
          .where('p.isActive', '=', true)
          .select('p.id'),
      ),
    )
    .select([
      't.id',
      't.name',
      't.duration',
      't.pricePerDuration as price',
      's.id as staffId',
      's.firstName',
      's.lastName',
    ])
    .orderBy('t.name')
    .orderBy('s.lastName');
}

type SlotInput = {
  day: string;
  treatmentId: string;
  staffId?: string;
  reservationId?: string;
};

function onLeave(
  day: string,
  leave: { from: Date; to: Date | null; repeat: boolean | null },
) {
  const start = clinicDay(leave.from);
  const end = clinicDay(leave.to ?? leave.from);

  if (!leave.repeat) return day >= start && day <= end;

  const a = start.slice(5),
    b = end.slice(5),
    d = day.slice(5);

  return a <= b ? d >= a && d <= b : d >= a || d <= b;
}

export async function slots(
  { db, patientId, organizationId }: Scope,
  input: SlotInput,
) {
  const { day, treatmentId, staffId, reservationId } = input;
  const date = new Date(day + 'T00:00:00+08:00');

  if (
    !Number.isFinite(date.getTime()) ||
    clinicDay(date) !== day ||
    day < clinicDay(new Date()) ||
    date.getTime() > Date.now() + 90 * 86400000
  )
    return [];

  const weekday = date
    .toLocaleDateString('en-US', { timeZone: 'Asia/Manila', weekday: 'long' })
    .toUpperCase();

  let query = catalog(db, organizationId)
    .where('t.id', '=', treatmentId)
    .innerJoin('WorkSchedule as w', 'w.staffId', 's.id')
    .where(sql<string>`w.day::text`, '=', weekday)
    .select([
      sql<string>`w."from"::text`.as('start'),
      sql<string>`w."to"::text`.as('end'),
    ]);

  if (staffId) query = query.where('s.id', '=', staffId);
  const doctors = await query.execute();

  if (!doctors.length) return [];

  const [leave, sets, busy] = await Promise.all([
    db
      .selectFrom('_StaffDayOff as l')
      .innerJoin('DayOff as d', 'd.id', 'l.A')
      .where(
        'l.B',
        'in',
        doctors.map((d) => d.staffId),
      )
      .select(['l.B', 'd.from', 'd.to', 'd.repeat'])
      .execute(),
    db
      .selectFrom('_TreatmentPeripheralSets as x')
      .innerJoin('PeripheralSet as p', 'p.id', 'x.A')
      .where('x.B', '=', treatmentId)
      .where('p.organizationId', '=', organizationId)
      .where('p.isActive', '=', true)
      .select('p.id')
      .orderBy('p.id')
      .execute(),
    db
      .selectFrom('Reservation')
      .where('organizationId', '=', organizationId)
      .where('isArchived', '=', false)
      .where('status', '!=', 'CANCELLED')
      .where('startTime', '<', new Date(date.getTime() + 86400000))
      .where('endTime', '>', date)
      .select([
        'id',
        'startTime',
        'endTime',
        'peripheralSetId',
        'staffId',
        'patientId',
      ])
      .execute(),
  ]);

  const results = [];

  for (const doctor of doctors) {
    if (leave.some((l) => l.B === doctor.staffId && onLeave(day, l))) continue;
    const duration = Math.round(doctor.duration * 60);
    const end = new Date(day + 'T' + doctor.end + '+08:00').getTime();

    for (
      let time = new Date(day + 'T' + doctor.start + '+08:00').getTime();
      time + duration * 60000 <= end;
      time += 1800000
    ) {
      if (time <= Date.now() || duration <= 0) continue;

      const startTime = new Date(time),
        endTime = new Date(time + duration * 60000);

      const lunch = new Date(day + 'T13:00:00+08:00').getTime();

      if (time < lunch + 3600000 && endTime.getTime() > lunch) continue;

      const conflicts = busy.filter(
        (r) =>
          !(r.id === reservationId && r.patientId === patientId) &&
          r.startTime < endTime &&
          r.endTime > startTime,
      );

      if (
        conflicts.some(
          (r) => r.patientId === patientId || r.staffId === doctor.staffId,
        )
      )
        continue;

      const set = sets.find(
        (p) => !conflicts.some((r) => r.peripheralSetId === p.id),
      );

      if (set)
        results.push({
          startTime,
          endTime,
          duration,
          staffId: doctor.staffId,
          peripheralSetId: set.id,
        });
    }
  }

  return results.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
}
