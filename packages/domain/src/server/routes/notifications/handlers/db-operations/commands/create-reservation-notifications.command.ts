import type { DatabaseInstance } from '@/db';
import type { NotificationType } from '@/db/prisma/out/enums';
import type { Viewer } from '@/server/common/access';
import type { getReservationById } from '@/server/routes/reservations/handlers/db-operations/queries/get-reservation.query';

type Reservation = NonNullable<Awaited<ReturnType<typeof getReservationById>>>;

type Previous = { staffId: string; startTime: Date; endTime: Date };

const titles = {
  RESERVATION_CREATED: 'New reservation',
  RESERVATION_RESCHEDULED: 'Reservation rescheduled',
  RESERVATION_CANCELLED: 'Reservation cancelled',
};

async function recipients(
  db: DatabaseInstance,
  viewer: Viewer,
  staffIds: string[],
) {
  const rows = await db
    .selectFrom('member')
    .leftJoin('account', 'member.userId', 'account.userId')
    .leftJoin('Staff', (join) =>
      join
        .onRef('Staff.accountId', '=', 'account.id')
        .on('Staff.organizationId', '=', viewer.organizationId),
    )
    .where('member.organizationId', '=', viewer.organizationId)
    .where('member.userId', '!=', viewer.userId)
    .where((eb) =>
      viewer.role === 'doctor'
        ? eb.or([
            eb('member.role', 'in', ['owner', 'admin']),
            eb('Staff.id', 'in', staffIds),
          ])
        : eb('Staff.id', 'in', staffIds),
    )
    .select(['member.userId', 'Staff.status', 'Staff.isArchived', 'Staff.id'])
    .execute();

  const users = new Set(rows.map((row) => row.userId));

  for (const row of rows) {
    if (row.id && (row.status !== 'ACTIVE' || row.isArchived))
      users.delete(row.userId);
  }

  return [...users];
}

export async function createReservationNotifications(
  db: DatabaseInstance,
  viewer: Viewer,
  type: NotificationType,
  reservation: Reservation | undefined,
  previous?: Previous,
) {
  if (!reservation?.doctor || !reservation.patient || !reservation.treatment)
    return;
  const { doctor, patient, treatment, startTime, endTime } = reservation;

  if (
    previous &&
    previous.staffId === doctor.id &&
    previous.startTime.getTime() === startTime.getTime() &&
    previous.endTime.getTime() === endTime.getTime()
  )
    return;

  const users = await recipients(
    db,
    viewer,
    previous ? [doctor.id, previous.staffId] : [doctor.id],
  );

  if (!users.length) return;
  const timeZone = 'Asia/Manila';

  const metadata = {
    patientName: patient.name,
    doctorName: [doctor.firstName, doctor.lastName].join(' '),
    treatmentName: treatment.name,
    reservationDate: startTime.toLocaleDateString('en-CA', { timeZone }),
    oldStartTime: previous?.startTime.toISOString(),
    newStartTime: startTime.toISOString(),
  };

  const when = startTime.toLocaleString('en-PH', {
    timeZone,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  await db
    .insertInto('Notification')
    .values(
      users.map((recipientUserId) => ({
        organizationId: viewer.organizationId,
        recipientUserId,
        actorUserId: viewer.userId,
        type,
        title: titles[type],
        message: `${patient.name} · ${treatment.name} with ${metadata.doctorName} · ${when}`,
        entityType: 'RESERVATION',
        entityId: reservation.id,
        metadata,
      })),
    )
    .execute();
}
