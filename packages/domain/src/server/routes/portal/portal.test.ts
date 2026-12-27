import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { createDb } from '@/db';
import mailer from '@/server/common/lib/mailer';
import type { TrpcContextSession } from '@/server/types';

import { updatePatient } from '../patient/handlers/db-operations/commands/update-patient.command';
import { clinicDay } from './handlers/db-operations/queries/slots.query';
import portal from './index';

const url = process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!url)('patient portal on migrated PostgreSQL', () => {
  const db = createDb({ databaseUrl: url ?? '' });
  const organizationId = crypto.randomUUID();
  const other = crypto.randomUUID();
  const owner = crypto.randomUUID();
  const now = new Date();
  const staffId = crypto.randomUUID();
  const treatmentId = crypto.randomUUID();
  const chair = crypto.randomUUID();

  const ids: [string, string, string, string] = [
    crypto.randomUUID(),
    crypto.randomUUID(),
    crypto.randomUUID(),
    crypto.randomUUID(),
  ];

  const emailFor = (id: string) => id + '@example.invalid';
  const day = clinicDay(new Date(Date.now() + 4 * 86400000));
  const start = new Date(day + 'T09:00:00+08:00');
  const anonymous = { db, session: null, organizationId: null };

  const clinic = (org = organizationId) =>
    portal.createCaller({
      db,
      organizationId: org,
      session: { user: { id: owner } } as TrpcContextSession['session'],
    });

  const publicApi = portal.createCaller(anonymous);
  const codes = new Map<string, string>();

  const mail = vi
    .spyOn(mailer, 'sendPortalEmail')
    .mockImplementation(async (email, code) => {
      if (code) codes.set(email, code);
    });

  async function login(index: 0 | 1 | 2 | 3) {
    const email = emailFor(ids[index]);
    const resHeaders = new Headers();
    const api = portal.createCaller({ ...anonymous, resHeaders });
    await api.requestCode({ email });
    const code = codes.get(email) ?? '';
    await api.verify({ email, code });
    const cookie = resHeaders.get('Set-Cookie');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
    const portalToken = cookie?.match(/portal=([a-f0-9]+)/)?.[1];

    return portal.createCaller({ ...anonymous, portalToken });
  }

  beforeAll(async () => {
    for (const name of [
      'SERVER_AUTH_SECRET',
      'SERVER_GOOGLE_CLIENT_ID',
      'SERVER_GOOGLE_CLIENT_SECRET',
      'AWS_BUCKET_REGION',
      'AWS_BUCKET_NAME',
      'AWS_ACCESS_KEY',
      'AWS_ACCESS_KEY_SECRET',
    ])
      vi.stubEnv(name, crypto.randomUUID());
    vi.stubEnv('SERVER_POSTGRES_URL', url ?? '');
    vi.stubEnv('SERVER_RESEND_EMAIL', 'test@example.invalid');
    vi.stubEnv('SERVER_RESEND_API_KEY', 're_test');
    vi.stubEnv('PUBLIC_WEB_URL', 'https://test.invalid');
    await db
      .insertInto('organization')
      .values(
        [organizationId, other].map((id) => ({
          id,
          name: 'Test',
          slug: id,
          slogan: '',
          createdAt: now,
        })),
      )
      .execute();
    await db
      .insertInto('user')
      .values({
        id: owner,
        email: owner + '@example.invalid',
        emailVerified: true,
        name: 'Owner',
        createdAt: now,
        updatedAt: now,
      })
      .execute();
    await db
      .insertInto('member')
      .values(
        [organizationId, other].map((org) => ({
          id: crypto.randomUUID(),
          userId: owner,
          organizationId: org,
          role: 'owner',
          createdAt: now,
        })),
      )
      .execute();
    await db
      .insertInto('Staff')
      .values({
        id: staffId,
        type: 'DOCTOR',
        firstName: 'Bea',
        lastName: 'Test',
        position: 'Dentist',
        contactNumber: '123456789',
        employmentType: 'FULL_TIME',
        organizationId,
      })
      .execute();
    await db
      .insertInto('Treatment')
      .values({
        id: treatmentId,
        organizationId,
        name: 'Exam',
        category: 'MEDICAL_SERVICE',
        visitType: 'SINGLE_VISIT',
        duration: 1,
        pricePerDuration: 500,
      })
      .execute();
    await db
      .insertInto('PeripheralSet')
      .values({ id: chair, name: 'A', organizationId })
      .execute();
    await db
      .insertInto('_StaffAssignedTreatment')
      .values({ A: staffId, B: treatmentId })
      .execute();
    await db
      .insertInto('_TreatmentPeripheralSets')
      .values({ A: chair, B: treatmentId })
      .execute();
    await db
      .insertInto('WorkSchedule')
      .values({
        staffId,
        day:
          (
            [
              'SUNDAY',
              'MONDAY',
              'TUESDAY',
              'WEDNESDAY',
              'THURSDAY',
              'FRIDAY',
              'SATURDAY',
            ] as const
          )[start.getUTCDay()] ?? 'SUNDAY',
        from: '08:00:00',
        to: '17:00:00',
      })
      .execute();

    for (const id of ids) {
      await db
        .insertInto('Patient')
        .values({
          id,
          organizationId,
          firstName: 'Ana',
          lastName: 'Test',
          age: 27,
          address: 'Manila',
          email: emailFor(id),
          phoneNumber: '123456789',
          gender: 'FEMALE',
          dentalCareStart: 'ABOUT_20',
          lastDentalVisit: 'A_YEAR_AGO',
          oralHygieneDuration: 'AROUND_1_MINUTE',
          washTeethFrequency: 'TWICE',
          changeToothBrushFrequency: 'EVERY_YEAR',
        })
        .execute();
      await clinic().invite({ patientId: id, revoke: false });
    }
  });
  afterAll(async () => {
    mail.mockRestore();
    await db
      .deleteFrom('MedicalService')
      .where('organizationId', '=', organizationId)
      .execute();
    await db
      .deleteFrom('ToothCondition')
      .where('code', '=', organizationId)
      .execute();
    await db
      .deleteFrom('MedicalCheckup')
      .where('patientRefId', '=', ids[3])
      .execute();
    await db.deleteFrom('Bill').where('assetId', '=', organizationId).execute();
    await db.deleteFrom('Asset').where('id', '=', organizationId).execute();
    vi.unstubAllEnvs();
    await db
      .deleteFrom('PatientRequest')
      .where('organizationId', '=', organizationId)
      .execute();
    await db
      .deleteFrom('Reservation')
      .where('organizationId', '=', organizationId)
      .execute();
    await db
      .deleteFrom('Patient')
      .where('organizationId', '=', organizationId)
      .execute();
    await db
      .deleteFrom('WorkSchedule')
      .where('staffId', '=', staffId)
      .execute();
    await db.deleteFrom('Staff').where('id', '=', staffId).execute();
    await db.deleteFrom('Treatment').where('id', '=', treatmentId).execute();
    await db.deleteFrom('PeripheralSet').where('id', '=', chair).execute();
    await db.deleteFrom('member').where('userId', '=', owner).execute();
    await db.deleteFrom('account').where('accountId', 'in', ids).execute();
    await db
      .deleteFrom('user')
      .where('email', 'in', [...ids.map(emailFor), owner + '@example.invalid'])
      .execute();
    await db
      .deleteFrom('organization')
      .where('id', 'in', [organizationId, other])
      .execute();
    await db.destroy();
  });

  it('rejects unknown, expired, locked and already used codes and grants no membership', async () => {
    expect(await publicApi.workspace()).toBeNull();
    await expect(publicApi.catalog()).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
    await expect(
      clinic(other).invite({ patientId: ids[2], revoke: false }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await publicApi.requestCode({
      email: 'unknown-' + organizationId + '@example.invalid',
    });
    expect(codes.size).toBe(0);
    const email = emailFor(ids[2]);
    await publicApi.requestCode({ email });
    const code = codes.get(email) ?? '';

    for (let n = 0; n < 5; n++)
      await expect(
        publicApi.verify({ email, code: '00000000' }),
      ).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    await expect(publicApi.verify({ email, code })).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
    await db
      .updateTable('PortalAccess')
      .set({ attempts: 0, sentAt: new Date(Date.now() - 700000) })
      .where('email', '=', email)
      .execute();
    await expect(publicApi.verify({ email, code })).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
    const user = await login(2);
    await expect(
      publicApi.verify({ email, code: codes.get(email) ?? '' }),
    ).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    await expect(user.queue()).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    expect((await user.workspace())?.identity.patientId).toBe(ids[2]);
    expect(
      await db
        .selectFrom('member')
        .innerJoin('user', 'member.userId', 'user.id')
        .where('user.email', '=', email)
        .select('member.id')
        .execute(),
    ).toHaveLength(0);
    await updatePatient(db, organizationId, ids[2], {
      email: email.toUpperCase(),
    });
    expect(await user.workspace()).not.toBeNull();
    await user.signOut();
    expect(await user.workspace()).toBeNull();
    await updatePatient(db, organizationId, ids[2], { email: 'new-' + email });
    expect(
      await db
        .selectFrom('PortalAccess')
        .where('patientId', '=', ids[2])
        .select('patientId')
        .execute(),
    ).toHaveLength(0);
    expect(
      (
        await db
          .selectFrom('Patient')
          .where('id', '=', ids[2])
          .select('accountId')
          .executeTakeFirstOrThrow()
      ).accountId,
    ).toBeNull();
  });
  it('serializes competing bookings, isolates private forms, and preserves visits through review', async () => {
    const a = await login(0),
      b = await login(1);

    const choices = await a.slots({ day, treatmentId, staffId });
    expect(choices.some((t) => t.startTime.getTime() === start.getTime())).toBe(
      true,
    );
    expect(choices.some((t) => t.startTime.getUTCHours() === 5)).toBe(false);

    const input = {
      kind: 'BOOK' as const,
      treatmentId,
      staffId,
      startTime: start,
    };

    const requests = await Promise.all([a.request(input), b.request(input)]);
    await expect(a.request(input)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
    expect((await clinic(other).queue()).requests).toHaveLength(0);

    const approvals = await Promise.allSettled(
      requests.map(({ id }) => clinic().decide({ id, approve: true })),
    );

    expect(approvals.filter((x) => x.status === 'fulfilled')).toHaveLength(1);

    const [patient, peer] =
      approvals[0]?.status === 'fulfilled' ? [a, b] : [b, a];

    const visit = (await patient.workspace())?.appointments[0];

    if (!visit) throw Error('No approved visit');
    const reservationId = visit.id;
    expect((await peer.workspace())?.appointments).toHaveLength(0);
    await expect(
      peer.confirm({ id: reservationId, start }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    await patient.confirm({ id: reservationId, start });

    const details = {
      age: '31',
      allergies: 'Test allergy',
      medication: 'None',
      conditions: 'None',
      brushing: 'Twice a day',
      flossing: 'Daily',
      concerns: '',
    };

    await patient.intake({ reservationId, details, submit: false });
    expect((await clinic().queue()).intakes).toHaveLength(0);
    await expect(
      peer.intake({ reservationId, details, submit: true }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    await patient.intake({ reservationId, details, submit: true });
    await expect(
      patient.intake({ reservationId, details, submit: false }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    expect((await clinic().queue()).intakes[0]?.details).toEqual(details);
    await clinic().reviewIntake({ reservationId });
    expect((await patient.workspace())?.identity.age).toBe(27);

    const move = await patient.request({
      kind: 'MOVE',
      staffId,
      reservationId,
      originalStart: start,
      startTime: new Date(start.getTime() + 3600000),
    });

    expect(
      (await patient.workspace())?.appointments[0]?.confirmedAt,
    ).toBeTruthy();
    await clinic().decide({ ...move, approve: true });
    const moved = (await patient.workspace())?.appointments[0];
    expect(moved?.confirmedAt).toBeNull();
    const originalStart = new Date(start.getTime() + 3600000);
    expect(moved?.startTime).toEqual(originalStart);

    const cancel = await patient.request({
      kind: 'CANCEL',
      reservationId,
      originalStart,
    });

    await clinic().decide({ ...cancel, approve: false });
    expect((await patient.workspace())?.appointments[0]?.status).toBe(
      'PENDING',
    );

    const again = await patient.request({
      kind: 'CANCEL',
      reservationId,
      originalStart,
    });

    await clinic().decide({ ...again, approve: true });
    expect((await patient.workspace())?.appointments[0]?.status).toBe(
      'CANCELLED',
    );
    await clinic().invite({ patientId: ids[0], revoke: true });
    expect(await a.workspace()).toBeNull();
    await db
      .updateTable('PortalAccess')
      .set({ expiresAt: now })
      .where('patientId', '=', ids[1])
      .execute();
    expect(await b.workspace()).toBeNull();
  });

  it('publishes finished care and paid bills without raw records, internal notes, or costs', async () => {
    const patient = await login(3);

    const visit = await db
      .insertInto('Reservation')
      .values({
        organizationId,
        staffId,
        initialTreatmentId: treatmentId,
        patientId: ids[3],
        startTime: now,
        endTime: now,
        duration: 60,
        status: 'DONE',
        note: 'PRIVATE',
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    await db
      .insertInto('Asset')
      .values({
        id: organizationId,
        organizationId,
        name: 'PRIVATE',
        icon: 'bank',
        color: 'blue',
        currentAmount: '100.00',
        userId: owner,
      })
      .execute();
    await db
      .insertInto('Bill')
      .values({
        reservationId: visit.id,
        assetId: organizationId,
        amount: 250,
        status: 'PAID',
        billType: 'TREATMENT_FEE',
        directCost: '123.00',
        paidAt: now,
      })
      .execute();

    const checkup = await db
      .insertInto('MedicalCheckup')
      .values({
        patientRefId: ids[3],
        reservationId: visit.id,
        status: 'LATEST',
        bloodPressureMm: 120,
        bloodPressureHg: 80,
        allergies: ['PRIVATE'],
        particularSickness: [],
        occlusi: 'NORMAL',
        torusPalatinus: 'NO',
        torusMandibularis: 'NO',
        palatum: 'NO',
        diastema: '',
        anomalous: '',
        recordedAt: now,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    const condition = await db
      .insertInto('ToothCondition')
      .values({ name: 'Filled', code: organizationId })
      .returning('id')
      .executeTakeFirstOrThrow();

    const service = await db
      .insertInto('MedicalService')
      .values({
        organizationId,
        treatmentId,
        medicalCheckupId: checkup.id,
        toothConditionId: condition.id,
        toothNumber: 14,
        note: 'PRIVATE',
        status: 'DONE',
        approved: true,
      })
      .returning('id')
      .executeTakeFirstOrThrow();

    const view = await patient.workspace();
    expect(view?.bills[0]?.amount).toBe('250.00');
    expect(view?.records[0]?.services[0]).toMatchObject({
      tooth: 14,
      condition: 'Filled',
      done: true,
    });
    expect(JSON.stringify(view)).not.toMatch(
      /PRIVATE|directCost|assetId|medicalCheckupId/,
    );
    await db
      .updateTable('MedicalCheckup')
      .where('id', '=', checkup.id)
      .set({
        record: {
          outcomes: [
            {
              serviceId: service.id,
              area: 'TOOTH',
              done: false,
              reason: 'PRIVATE',
            },
          ],
          summary: [],
          advice: { action: 'SUGGEST', serviceIds: [service.id] },
        },
      })
      .execute();
    const modern = await patient.workspace();
    expect(modern?.records[0]?.followUp).toEqual(['Exam · tooth 14']);
    expect(JSON.stringify(modern)).not.toContain('PRIVATE');
    await db
      .updateTable('Patient')
      .where('id', '=', ids[3])
      .set({ status: 'INACTIVE' })
      .execute();
    expect(await patient.workspace()).toBeNull();
  });
});
