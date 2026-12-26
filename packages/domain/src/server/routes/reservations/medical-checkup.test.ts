import type { MedicalCheckupInput, SaveCheckupDraftInput } from '@repo/schemas';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';

import reservations from './index';

const databaseUrl = process.env.CHECKUP_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)('medical checkups on migrated PostgreSQL', () => {
  const db = createDb({ databaseUrl: databaseUrl ?? '' });
  const org = crypto.randomUUID();
  const peer = crypto.randomUUID();
  const frontDesk = crypto.randomUUID();
  const otherOrg = crypto.randomUUID();
  const patientId = crypto.randomUUID();
  const staffId = crypto.randomUUID();
  const filling = crypto.randomUUID();
  const cleaning = crypto.randomUUID();
  const reservationId = crypto.randomUUID();
  const nextVisit = crypto.randomUUID();
  const now = new Date();

  const caller = (organizationId: string, userId = org) =>
    reservations.createCaller({
      db,
      organizationId,
      session: { user: { id: userId } } as TrpcContextSession['session'],
    });

  const api = caller(org);

  const input: MedicalCheckupInput = {
    reservationId,
    expectedUpdatedAt: null,
    bloodPressureMm: 118,
    bloodPressureHg: 76,
    particularSickness: [],
    allergies: ['Pollen'],
    occlusi: 'NORMAL',
    torusPalatinus: 'NO',
    torusMandibularis: 'NO',
    palatum: 'NO',
    diastema: '',
    anomalous: '',
    othersNotListed: '',
    medicalServices: [
      {
        toothNumber: 18,
        toothConditionId: org,
        treatmentId: filling,
        approved: true,
        unapprovedReason: '',
        note: 'Review',
      },
    ],
    cosmeticServices: [
      {
        maxilla: true,
        mandible: false,
        treatmentId: cleaning,
        approved: false,
        unapprovedReason: 'Deferred',
        condition: '',
      },
    ],
  };

  const draft: SaveCheckupDraftInput = {
    reservationId,
    expectedUpdatedAt: null,
    progress: {
      page: 0,
      fields: {
        bloodPressureMm: '12',
        bloodPressureHg: '',
        particularSickness: [],
        allergies: ['Dust'],
        occlusi: '',
        torusPalatinus: '',
        torusMandibularis: '',
        palatum: '',
        diastema: '',
        anomalous: '',
        othersNotListed: '',
        medicalServices: [],
        cosmeticServices: [],
      },
    },
  };

  beforeAll(async () => {
    await db
      .insertInto('user')
      .values({
        id: org,
        email: `${org}@example.invalid`,
        name: 'Author',
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      })
      .execute();
    await db
      .insertInto('organization')
      .values({ id: org, name: org, slug: org, createdAt: now, slogan: '' })
      .execute();
    await db
      .insertInto('organization')
      .values({
        id: otherOrg,
        name: otherOrg,
        slug: otherOrg,
        createdAt: now,
        slogan: '',
      })
      .execute();
    await db
      .insertInto('user')
      .values(
        [peer, frontDesk].map((id) => ({
          id,
          email: id + '@example.invalid',
          name: 'Staff',
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        })),
      )
      .execute();
    await db
      .insertInto('member')
      .values([
        {
          id: org,
          userId: org,
          organizationId: org,
          role: 'owner',
          createdAt: now,
        },
        {
          id: peer,
          userId: peer,
          organizationId: org,
          role: 'doctor',
          createdAt: now,
        },
        {
          id: frontDesk,
          userId: frontDesk,
          organizationId: org,
          role: 'genStaff',
          createdAt: now,
        },
        {
          id: otherOrg,
          userId: org,
          organizationId: otherOrg,
          role: 'admin',
          createdAt: now,
        },
      ])
      .execute();
    await db
      .insertInto('Patient')
      .values({
        id: patientId,
        organizationId: org,
        firstName: 'Test',
        lastName: 'Patient',
        address: '',
        age: 30,
        email: `${org}@example.invalid`,
        gender: 'MALE',
        phoneNumber: '',
        dentalCareStart: 'TEENAGER',
        lastDentalVisit: 'A_YEAR_AGO',
        oralHygieneDuration: 'AROUND_1_MINUTE',
        washTeethFrequency: 'TWICE',
        changeToothBrushFrequency: 'EVERY_3_MONTHS',
      })
      .execute();
    await db
      .insertInto('Staff')
      .values({
        id: staffId,
        organizationId: org,
        type: 'DOCTOR',
        contactNumber: '',
        employmentType: 'FULL_TIME',
        firstName: 'Test',
        lastName: 'Doctor',
        position: 'Dentist',
      })
      .execute();
    await db
      .insertInto('ToothCondition')
      .values({ id: org, name: 'Test', code: org })
      .execute();

    for (const id of [filling, cleaning]) {
      await db
        .insertInto('Treatment')
        .values({
          id,
          organizationId: org,
          name: id,
          category: id === filling ? 'MEDICAL_SERVICE' : 'COSMETIC_SERVICE',
          duration: 1,
          pricePerDuration: 1,
          visitType: 'SINGLE_VISIT',
        })
        .execute();
      await db
        .insertInto('_StaffAssignedTreatment')
        .values({ A: staffId, B: id })
        .execute();
    }

    for (const id of [reservationId, nextVisit]) {
      await db
        .insertInto('Reservation')
        .values({
          id,
          organizationId: org,
          patientId,
          staffId,
          initialTreatmentId: filling,
          startTime: now,
          endTime: new Date(now.getTime() + 3600000),
          duration: 60,
          status: 'ENCOUNTER',
        })
        .execute();
    }
  });
  afterAll(async () => {
    await db
      .deleteFrom('MedicalService')
      .where('organizationId', '=', org)
      .execute();
    await db
      .deleteFrom('CosmeticService')
      .where('organizationId', '=', org)
      .execute();
    await db
      .deleteFrom('MedicalCheckup')
      .where('patientRefId', '=', patientId)
      .execute();
    await db
      .deleteFrom('Reservation')
      .where('organizationId', '=', org)
      .execute();
    await db
      .deleteFrom('_StaffAssignedTreatment')
      .where('A', '=', staffId)
      .execute();
    await db
      .deleteFrom('Treatment')
      .where('organizationId', '=', org)
      .execute();
    await db.deleteFrom('ToothCondition').where('id', '=', org).execute();
    await db.deleteFrom('Staff').where('id', '=', staffId).execute();
    await db.deleteFrom('Patient').where('id', '=', patientId).execute();
    await db
      .deleteFrom('member')
      .where('organizationId', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('organization')
      .where('id', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('user')
      .where('id', 'in', [org, peer, frontDesk])
      .execute();
    await db.destroy();
  });

  it('pages reservation history with filtered totals and organization-wide treatment choices', async () => {
    const from = new Date('2024-03-01T00:00:00+08:00');
    const until = new Date('2024-03-02T00:00:00+08:00');

    const rows = [0, 11, 12, 13, 24].map((hour) => ({
      id: crypto.randomUUID(),
      organizationId: org,
      patientId,
      staffId,
      initialTreatmentId: hour === 12 ? cleaning : filling,
      startTime: new Date(from.getTime() + hour * 3600000),
      endTime: new Date(from.getTime() + (hour + 1) * 3600000),
      duration: 60,
      status: hour === 12 ? ('CANCELLED' as const) : ('DONE' as const),
      isArchived: hour === 13,
      note: hour >= 11 ? 'Review' : null,
    }));

    await db.insertInto('Reservation').values(rows).execute();
    const input = { from, until, timeZone: 'Asia/Manila', page: 1, perPage: 1 };

    const first = await api.getReservationHistory(input);
    expect(first.data.map((row) => row.id)).toEqual([rows[2]?.id]);
    expect(first.count).toBe(3);
    expect(first.summary).toMatchObject({ DONE: 2, CANCELLED: 1 });
    expect(first.treatments.map((item) => item.id).sort()).toEqual(
      [cleaning, filling].sort(),
    );
    expect(
      (await api.getReservationHistory({ ...input, page: 2 })).data[0]?.id,
    ).toBe(rows[1]?.id);

    const filtered = await api.getReservationHistory({
      ...input,
      search: 'test patient',
      staffId,
      statuses: ['DONE', 'CANCELLED'],
      treatmentIds: [filling],
      timeOfDay: ['morning'],
      hasNotes: true,
    });

    expect(filtered.data.map((row) => row.id)).toEqual([rows[1]?.id]);
    expect(filtered.count).toBe(1);
    expect(filtered.summary).toMatchObject({ DONE: 1, CANCELLED: 0 });
    expect(filtered.treatments).toHaveLength(2);
    expect(
      (await api.getReservationHistory({ ...input, timeOfDay: ['afternoon'] }))
        .count,
    ).toBe(1);
    expect(
      (await api.getReservationHistory({ ...input, search: 'unmatched' }))
        .count,
    ).toBe(0);
    expect(await caller(otherOrg).getReservationHistory(input)).toMatchObject({
      data: [],
      count: 0,
      treatments: [],
    });
    await db
      .deleteFrom('Reservation')
      .where(
        'id',
        'in',
        rows.map((row) => row.id),
      )
      .execute();
  });

  it('loads patient details and restricts note and status edits to the current active reservation', async () => {
    const input = {
      reservationId,
      previousStatus: 'ENCOUNTER',
      status: 'PENDING',
      previousNote: null,
      note: 'Review',
    } as const;

    const { data } = await api.getMedicalCheckup({ reservationId });
    expect(data.reservation).toMatchObject({
      age: 30,
      gender: 'MALE',
      email: `${org}@example.invalid`,
    });
    expect(data.bills).toEqual([]);
    await expect(
      caller(otherOrg).updateReservationDetails(input),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    await api.updateReservationDetails(input);
    expect(
      (await api.getMedicalCheckup({ reservationId })).data.reservation,
    ).toMatchObject({ note: 'Review', status: 'PENDING' });
    await expect(
      api.updateReservationDetails({ ...input, previousStatus: 'PENDING' }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    await api.updateReservationDetails({
      ...input,
      previousStatus: 'PENDING',
      status: 'ENCOUNTER',
      previousNote: 'Review',
      note: '',
    });
  });

  it('allows front desk intake without chart writes', async () => {
    const desk = caller(org, frontDesk);
    await expect(
      desk.getMedicalCheckup({ reservationId }),
    ).resolves.toMatchObject({ status: 'SUCCESS' });
    await expect(desk.saveCheckupDraft(draft)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    await expect(desk.saveMedicalCheckup(input)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });
  it('denies cross-organization reads and writes', async () => {
    const other = caller(otherOrg);
    await expect(
      other.getMedicalCheckup({ reservationId }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(other.saveMedicalCheckup(input)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    await expect(other.saveCheckupDraft(draft)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('resumes private, incomplete progress without changing history or other visits', async () => {
    await api.saveCheckupDraft(draft);
    const reloaded = await api.getMedicalCheckup({ reservationId });
    expect(reloaded.data.progress).toEqual(draft.progress);
    expect(reloaded.data.current).toBeUndefined();
    expect(
      (
        await caller(org, peer).getMedicalCheckup({
          reservationId,
        })
      ).data.progress,
    ).toBeUndefined();
    const next = await api.getMedicalCheckup({ reservationId: nextVisit });
    expect(next.data.progress).toBeUndefined();
    expect(next.data.history).toBeUndefined();
    const progress = { ...draft.progress, page: 2 };
    await api.saveCheckupDraft({ ...draft, progress });
    expect(
      (await api.getMedicalCheckup({ reservationId })).data.progress,
    ).toEqual(progress);
    await expect(
      api.saveMedicalCheckup({
        ...input,
        medicalServices: [],
        cosmeticServices: [],
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    expect(
      (await api.getMedicalCheckup({ reservationId })).data.progress,
    ).toEqual(progress);
  });

  it('serializes first saves, edits pending plans, and retains history across visits', async () => {
    const saves = await Promise.allSettled([
      api.saveMedicalCheckup(input),
      api.saveMedicalCheckup(input),
    ]);

    expect(saves.filter((s) => s.status === 'fulfilled')).toHaveLength(1);

    const {
      data: { current, progress },
    } = await api.getMedicalCheckup({ reservationId });

    expect(progress).toBeUndefined();
    await expect(api.saveCheckupDraft(draft)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
    expect(current?.medicalServices).toMatchObject([
      { toothNumber: 18, approved: true, status: 'PENDING' },
    ]);
    expect(current?.cosmeticServices).toMatchObject([
      { maxilla: true, approved: false, unapprovedReason: 'Deferred' },
    ]);

    const edit = {
      ...input,
      expectedUpdatedAt: current?.updatedAt ?? null,
      cosmeticServices: [],
    };

    if (!current) throw new Error('Missing submitted checkup');

    const recordDraft = {
      reservationId,
      checkupId: current.id,
      expectedUpdatedAt: current.updatedAt,
      progress: { step: 0 as const, outcomes: [], summary: [] },
    };

    await api.saveRecordDraft(recordDraft);

    await api.saveCheckupDraft({
      ...draft,
      expectedUpdatedAt: edit.expectedUpdatedAt,
    });
    expect((await api.getMedicalCheckup({ reservationId })).data).toMatchObject(
      {
        progress: draft.progress,
        recordProgress: recordDraft.progress,
      },
    );
    expect(
      (await api.getMedicalCheckup({ reservationId })).data.current
        ?.bloodPressureMm,
    ).toBe(118);
    await expect(
      api.saveMedicalCheckup({
        ...edit,
        medicalServices: input.medicalServices.map((s) => ({
          ...s,
          treatmentId: cleaning,
        })),
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    expect(
      (await api.getMedicalCheckup({ reservationId })).data.current
        ?.cosmeticServices,
    ).toHaveLength(1);
    expect((await api.saveMedicalCheckup(edit)).data.id).toBe(current?.id);
    expect(
      (await api.getMedicalCheckup({ reservationId })).data.recordProgress,
    ).toBeUndefined();
    await expect(api.saveRecordDraft(recordDraft)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
    expect(
      (await api.getMedicalCheckup({ reservationId })).data.progress,
    ).toBeUndefined();
    expect(
      (await api.getMedicalCheckup({ reservationId })).data.current
        ?.cosmeticServices,
    ).toHaveLength(0);
    await expect(api.saveMedicalCheckup(edit)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
    const previous = await api.getMedicalCheckup({ reservationId: nextVisit });
    expect(previous.data.history?.allergies).toEqual(['Pollen']);
    expect(previous.data.toothHistory).toMatchObject([
      {
        toothNumber: 18,
        toothConditionId: org,
        name: filling,
        status: 'PENDING',
        note: 'Review',
      },
    ]);
    expect(previous.data.current).toBeUndefined();
    await api.saveMedicalCheckup({ ...input, reservationId: nextVisit });
    const reopened = await api.getMedicalCheckup({ reservationId: nextVisit });
    expect(reopened.data.history?.id).toBe(current?.id);
    expect(reopened.data.toothHistory).toHaveLength(1);
    const archived = await api.getMedicalCheckup({ reservationId });
    expect(archived.data.editable).toBe(false);
    expect(archived.data.current?.status).toBe('ARCHIVED');
    await expect(
      api.saveCheckupDraft({
        ...draft,
        expectedUpdatedAt: archived.data.current?.updatedAt ?? null,
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    await db
      .updateTable('MedicalService')
      .set({ status: 'DONE' })
      .where('organizationId', '=', org)
      .execute();
    expect(
      (await api.getMedicalCheckup({ reservationId: nextVisit })).data.editable,
    ).toBe(false);
  });

  it('records each approved tooth and arch, rejects stale or foreign changes and finishes a past Registered visit once', async () => {
    const id = crypto.randomUUID();
    await db
      .insertInto('Reservation')
      .values({
        id,
        organizationId: org,
        patientId,
        staffId,
        initialTreatmentId: filling,
        startTime: new Date('2020-01-01T08:30Z'),
        endTime: new Date('2020-01-01T09:00Z'),
        duration: 30,
        status: 'PENDING',
      })
      .execute();
    const visit = { reservationId: id };

    if (!input.medicalServices[0] || !input.cosmeticServices[0])
      throw new Error('Missing services');
    await api.saveMedicalCheckup({
      ...input,
      ...visit,
      medicalServices: [
        ...input.medicalServices,
        { ...input.medicalServices[0], toothNumber: 17 },
      ],
      cosmeticServices: [
        {
          ...input.cosmeticServices[0],
          mandible: true,
          approved: true,
          unapprovedReason: '',
        },
      ],
    });

    const read = async () => {
      const { data } = await api.getMedicalCheckup(visit);

      if (!data.current) throw new Error('Missing checkup');

      return data.current;
    };

    const initial = await read();
    const catalog = await api.getRecordOptions();
    expect(catalog.data.prices).toContainEqual({ id: filling, price: 1 });

    const version = {
      ...visit,
      checkupId: initial.id,
      expectedUpdatedAt: initial.updatedAt,
    };

    const [first, second] = initial.medicalServices;

    if (!first || !second || !initial.cosmeticServices[0])
      throw new Error('Expected two teeth and both arches');
    const arch = initial.cosmeticServices[0].id;

    const outcomes = [
      { serviceId: first.id, area: 'TOOTH' as const, done: true, reason: '' },
      {
        serviceId: second.id,
        area: 'TOOTH' as const,
        done: false,
        reason: 'Later',
      },
      { serviceId: arch, area: 'MAXILLA' as const, done: true, reason: '' },
      {
        serviceId: arch,
        area: 'MANDIBLE' as const,
        done: false,
        reason: 'Deferred',
      },
    ];

    const summary = [filling, cleaning].map((treatmentId) => ({
      treatmentId,
      price: '1.00',
      components: [],
      medicines: [],
    }));

    const record = { ...version, outcomes, summary };
    const bad = { code: 'BAD_REQUEST' };

    const partial = {
      ...version,
      progress: {
        step: 0 as const,
        outcomes: outcomes.slice(0, 1),
        summary: [],
      },
    };

    await api.saveRecordDraft(partial);
    expect((await api.getMedicalCheckup(visit)).data.recordProgress).toEqual(
      partial.progress,
    );
    expect(
      (await caller(org, peer).getMedicalCheckup(visit)).data.recordProgress,
    ).toBeUndefined();
    await expect(
      caller(otherOrg).saveRecordDraft(partial),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(
      api.saveRecordDraft({
        ...version,
        progress: { ...partial.progress, step: 1 },
      }),
    ).rejects.toMatchObject(bad);

    const progress = {
      step: 1 as const,
      outcomes,
      summary: summary.map((s) => ({ ...s, price: '' })),
    };

    await api.saveRecordDraft({ ...version, progress });
    expect((await api.getMedicalCheckup(visit)).data.recordProgress).toEqual(
      progress,
    );
    expect((await read()).updatedAt).toEqual(initial.updatedAt);
    await expect(
      api.finishReservation({ ...version, advice: { action: 'FINISH' } }),
    ).rejects.toMatchObject(bad);
    await expect(
      caller(otherOrg).saveMedicalRecord(record),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(
      api.saveMedicalRecord({ ...record, outcomes: outcomes.slice(1) }),
    ).rejects.toMatchObject(bad);
    await expect(
      api.saveMedicalRecord({
        ...record,
        outcomes: [...outcomes, ...outcomes],
      }),
    ).rejects.toMatchObject(bad);
    await expect(
      api.saveMedicalRecord({
        ...record,
        summary: summary.map((s) => ({
          ...s,
          medicines: [{ id: org, quantity: 1 }],
        })),
      }),
    ).rejects.toMatchObject(bad);
    expect((await read()).record).toBeNull();
    await api.saveMedicalRecord(record);
    expect(
      (await api.getMedicalCheckup(visit)).data.recordProgress,
    ).toBeUndefined();
    await expect(api.saveRecordDraft(partial)).rejects.toMatchObject(bad);
    const saved = await read();
    expect(saved.record).toEqual({ outcomes, summary });
    expect(saved.medicalServices.map((s) => s.status)).toEqual([
      'DONE',
      'PENDING',
    ]);
    expect(saved.recordedById).toBe(org);
    await expect(api.saveMedicalRecord(record)).rejects.toMatchObject(bad);
    await expect(
      api.saveCheckupDraft({
        ...draft,
        ...visit,
        expectedUpdatedAt: saved.updatedAt,
      }),
    ).rejects.toMatchObject(bad);
    await expect(
      api.saveMedicalCheckup({
        ...input,
        ...visit,
        expectedUpdatedAt: saved.updatedAt,
      }),
    ).rejects.toMatchObject(bad);
    const finish = { ...version, expectedUpdatedAt: saved.updatedAt };
    await api.saveRecordDraft({ ...finish, progress });
    expect((await api.getMedicalCheckup(visit)).data.recordProgress).toEqual(
      progress,
    );
    await expect(
      api.finishReservation({
        ...finish,
        advice: { action: 'SUGGEST', serviceIds: [first.id] },
      }),
    ).rejects.toMatchObject(bad);
    const advice = { action: 'SUGGEST' as const, serviceIds: [second.id] };
    await api.finishReservation({ ...finish, advice });
    expect(
      await db
        .selectFrom('Notification')
        .select('id')
        .where('entityId', '=', finish.reservationId)
        .execute(),
    ).toEqual([]);
    const closed = (await api.getMedicalCheckup(visit)).data;
    expect(closed.current?.record?.advice).toEqual(advice);
    expect(closed.reservation.status).toBe('DONE');
    expect(
      await db
        .selectFrom('MedicalRecordDraft')
        .select('userId')
        .where('checkupId', '=', initial.id)
        .execute(),
    ).toHaveLength(0);
    await expect(
      api.saveRecordDraft({ ...finish, progress }),
    ).rejects.toMatchObject(bad);
    expect(closed.bills).toEqual([]);
    await expect(
      api.finishReservation({ ...finish, advice }),
    ).rejects.toMatchObject(bad);
    await expect(
      api.saveMedicalRecord({
        ...record,
        expectedUpdatedAt: (await read()).updatedAt,
      }),
    ).rejects.toMatchObject(bad);
  });

  it('supports declined plans without marking services done and saves a recommendation', async () => {
    const visit = { reservationId: crypto.randomUUID() };
    await db
      .insertInto('Reservation')
      .values({
        id: visit.reservationId,
        organizationId: org,
        patientId,
        staffId,
        initialTreatmentId: filling,
        startTime: new Date(Date.now() + 86400000),
        endTime: new Date(Date.now() + 90000000),
        duration: 60,
        status: 'ENCOUNTER',
      })
      .execute();
    await api.saveMedicalCheckup({ ...input, ...visit, medicalServices: [] });

    const {
      data: { current },
    } = await api.getMedicalCheckup(visit);

    if (!current || !current.cosmeticServices[0])
      throw new Error('Missing cosmetic service');

    const record = {
      ...visit,
      checkupId: current.id,
      expectedUpdatedAt: current.updatedAt,
      outcomes: [],
      summary: [],
    };

    await expect(api.saveMedicalRecord(record)).rejects.toThrow(
      'has not started',
    );
    await db
      .updateTable('Reservation')
      .set({ startTime: now, endTime: new Date(now.getTime() + 3600000) })
      .where('id', '=', visit.reservationId)
      .execute();
    await expect(
      api.saveMedicalRecord({
        ...record,
        outcomes: [
          {
            serviceId: current.cosmeticServices[0].id,
            area: 'MAXILLA',
            done: true,
            reason: '',
          },
        ],
      }),
    ).rejects.toThrow('approved treatments');
    await api.saveMedicalRecord(record);
    const saved = (await api.getMedicalCheckup(visit)).data;
    expect(saved.editable).toBe(false);

    if (!saved.current) throw new Error('Missing record');
    await api.finishReservation({
      ...visit,
      checkupId: current.id,
      expectedUpdatedAt: saved.current.updatedAt,
      advice: { action: 'RECOMMEND', treatmentId: filling },
    });
    const finished = (await api.getMedicalCheckup(visit)).data;
    expect(finished.current?.record).toMatchObject({
      outcomes: [],
      summary: [],
      advice: { action: 'RECOMMEND', name: filling },
    });
    expect(finished.reservation.status).toBe('DONE');
  });

  it('enforces zero monetary values for doctor across options, drafts, submitted records, preserves author prices and locks genStaff clinical writes', async () => {
    const visitId = crypto.randomUUID();
    const assetId = crypto.randomUUID();
    const componentId = crypto.randomUUID();
    const treatmentComponentId = crypto.randomUUID();
    const doctorApi = caller(org, peer);
    const deskApi = caller(org, frontDesk);

    await db
      .insertInto('Asset')
      .values({
        id: assetId,
        organizationId: org,
        userId: org,
        name: 'Register',
        icon: 'wallet',
        color: 'blue',
        currentAmount: '0.00',
      })
      .execute();

    await db
      .insertInto('MedicalComponent')
      .values({
        id: componentId,
        organizationId: org,
        name: 'Composite',
        price: 150,
      })
      .execute();

    await db
      .insertInto('TreatmentComponent')
      .values({
        id: treatmentComponentId,
        medicalComponentId: componentId,
        treatmentId: filling,
        quantity: 1,
        free: true,
        freeUpTo: 2,
      })
      .execute();

    await db
      .insertInto('Reservation')
      .values({
        id: visitId,
        organizationId: org,
        patientId,
        staffId,
        initialTreatmentId: filling,
        startTime: new Date('2020-01-01T08:30Z'),
        endTime: new Date('2020-01-01T09:00Z'),
        duration: 30,
        status: 'ENCOUNTER',
      })
      .execute();

    await db
      .insertInto('Bill')
      .values({
        reservationId: visitId,
        assetId,
        billType: 'RESERVATION_FEE',
        amount: 450,
        status: 'UNPAID',
      })
      .execute();

    try {
      const visit = { reservationId: visitId };

      if (!input.medicalServices[0] || !input.cosmeticServices[0])
        throw new Error('Missing services');

      await doctorApi.saveMedicalCheckup({
        ...input,
        ...visit,
        cosmeticServices: [
          {
            ...input.cosmeticServices[0],
            approved: true,
            unapprovedReason: '',
          },
        ],
      });

      const doctorOptions = await doctorApi.getRecordOptions();
      expect(doctorOptions.data.canViewPrices).toBe(false);
      expect(doctorOptions.data.prices).toEqual([]);

      const doctorDefault = doctorOptions.data.defaults.find(
        (row) => row.id === componentId && row.treatmentId === filling,
      );

      expect(doctorDefault).toMatchObject({
        id: componentId,
        quantity: 1,
        free: null,
        freeUpTo: null,
        treatmentId: filling,
      });

      const ownerOptions = await api.getRecordOptions();
      expect(ownerOptions.data.canViewPrices).toBe(true);
      expect(ownerOptions.data.prices).toContainEqual({
        id: filling,
        price: 1,
      });
      expect(
        ownerOptions.data.defaults.find(
          (row) => row.id === componentId && row.treatmentId === filling,
        ),
      ).toMatchObject({ free: true, freeUpTo: 2 });

      const doctorBefore = (await doctorApi.getMedicalCheckup(visit)).data;
      expect(doctorBefore.canViewPrices).toBe(false);
      expect(doctorBefore.canEditClinical).toBe(true);
      expect(doctorBefore.billingAccess).toBeNull();
      expect(doctorBefore.bills).toEqual([]);

      const current = doctorBefore.current;

      if (!current?.medicalServices[0] || !current.cosmeticServices[0])
        throw new Error('Missing checkup services');

      const version = {
        ...visit,
        checkupId: current.id,
        expectedUpdatedAt: current.updatedAt,
      };

      const toothOutcome = {
        serviceId: current.medicalServices[0].id,
        area: 'TOOTH' as const,
        done: true,
        reason: '',
      };

      const firstOutcomes = [
        toothOutcome,
        {
          serviceId: current.cosmeticServices[0].id,
          area: 'MAXILLA' as const,
          done: false,
          reason: 'Later',
        },
      ];

      await doctorApi.saveRecordDraft({
        ...version,
        progress: {
          step: 1,
          outcomes: firstOutcomes,
          summary: [
            {
              treatmentId: filling,
              price: '999.99',
              components: [{ id: componentId, quantity: 1 }],
              medicines: [],
            },
          ],
        },
      });

      const doctorDraftRead = (await doctorApi.getMedicalCheckup(visit)).data;
      expect(doctorDraftRead.recordProgress?.summary).toHaveLength(1);
      expect(
        'price' in (doctorDraftRead.recordProgress?.summary[0] ?? {}),
      ).toBe(false);

      await expect(
        api.saveMedicalRecord({
          ...version,
          outcomes: firstOutcomes,
          summary: [
            {
              treatmentId: filling,
              components: [{ id: componentId, quantity: 1 }],
              medicines: [],
            },
          ],
        }),
      ).rejects.toMatchObject({ code: 'BAD_REQUEST' });

      await doctorApi.saveMedicalRecord({
        ...version,
        outcomes: firstOutcomes,
        summary: [
          {
            treatmentId: filling,
            price: '999.99',
            components: [{ id: componentId, quantity: 1 }],
            medicines: [],
          },
        ],
      });

      const doctorAfterFirst = (await doctorApi.getMedicalCheckup(visit)).data;
      expect(doctorAfterFirst.current?.record?.summary).toHaveLength(1);
      expect(
        'price' in (doctorAfterFirst.current?.record?.summary[0] ?? {}),
      ).toBe(false);

      const ownerAfterFirst = (await api.getMedicalCheckup(visit)).data;
      expect(ownerAfterFirst.canViewPrices).toBe(true);
      expect(ownerAfterFirst.bills).toHaveLength(1);
      expect(ownerAfterFirst.current?.record?.summary[0]?.price).toBe('1.00');

      if (!ownerAfterFirst.current) throw new Error('Missing saved checkup');

      await api.saveMedicalRecord({
        ...visit,
        checkupId: ownerAfterFirst.current.id,
        expectedUpdatedAt: ownerAfterFirst.current.updatedAt,
        outcomes: firstOutcomes,
        summary: [
          {
            treatmentId: filling,
            price: '670.50',
            components: [{ id: componentId, quantity: 1 }],
            medicines: [],
          },
        ],
      });

      const ownerAfterCustom = (await api.getMedicalCheckup(visit)).data;

      if (!ownerAfterCustom.current) throw new Error('Missing updated checkup');

      const bothDoneOutcomes = [
        toothOutcome,
        {
          serviceId: current.cosmeticServices[0].id,
          area: 'MAXILLA' as const,
          done: true,
          reason: '',
        },
      ];

      await doctorApi.saveMedicalRecord({
        ...visit,
        checkupId: ownerAfterCustom.current.id,
        expectedUpdatedAt: ownerAfterCustom.current.updatedAt,
        outcomes: bothDoneOutcomes,
        summary: [
          {
            treatmentId: filling,
            components: [{ id: componentId, quantity: 2 }],
            medicines: [],
          },
          {
            treatmentId: cleaning,
            components: [],
            medicines: [],
          },
        ],
      });

      const ownerAfterDoctorEdit = (await api.getMedicalCheckup(visit)).data;
      expect(ownerAfterDoctorEdit.current?.record?.summary).toMatchObject([
        { treatmentId: filling, price: '670.50' },
        { treatmentId: cleaning, price: '1.00' },
      ]);

      const doctorAfterEdit = (await doctorApi.getMedicalCheckup(visit)).data;

      for (const row of doctorAfterEdit.current?.record?.summary ?? []) {
        expect('price' in row).toBe(false);
      }

      const deskRead = (await deskApi.getMedicalCheckup(visit)).data;
      expect(deskRead.canEditClinical).toBe(false);
      expect(deskRead.editable).toBe(false);
      expect(deskRead.canViewPrices).toBe(true);
      expect(deskRead.billingAccess).toEqual({
        canCreate: true,
        canUpdate: true,
      });
      expect(deskRead.bills).toHaveLength(1);
      expect(deskRead.bills[0]?.amount).toBe(450);
      expect(deskRead.current?.allergies).toEqual(['Pollen']);
      expect(deskRead.progress).toBeUndefined();
      expect(deskRead.recordProgress).toBeUndefined();

      await expect(deskApi.getRecordOptions()).rejects.toMatchObject({
        code: 'FORBIDDEN',
      });
      await expect(
        deskApi.saveRecordDraft({
          ...visit,
          checkupId: current.id,
          expectedUpdatedAt: doctorAfterEdit.current?.updatedAt ?? now,
          progress: { step: 0, outcomes: [], summary: [] },
        }),
      ).rejects.toMatchObject({ code: 'FORBIDDEN' });
      await expect(
        deskApi.saveMedicalRecord({
          ...visit,
          checkupId: current.id,
          expectedUpdatedAt: doctorAfterEdit.current?.updatedAt ?? now,
          outcomes: bothDoneOutcomes,
          summary: [],
        }),
      ).rejects.toMatchObject({ code: 'FORBIDDEN' });
      await expect(
        deskApi.finishReservation({
          ...visit,
          checkupId: current.id,
          expectedUpdatedAt: doctorAfterEdit.current?.updatedAt ?? now,
          advice: { action: 'FINISH' },
        }),
      ).rejects.toMatchObject({ code: 'FORBIDDEN' });

      if (!doctorAfterEdit.current) throw new Error('Missing edited checkup');

      await doctorApi.finishReservation({
        ...visit,
        checkupId: doctorAfterEdit.current.id,
        expectedUpdatedAt: doctorAfterEdit.current.updatedAt,
        advice: { action: 'FINISH' },
      });

      const doctorFinished = (await doctorApi.getMedicalCheckup(visit)).data;
      expect(doctorFinished.reservation.status).toBe('DONE');
      expect(doctorFinished.bills).toEqual([]);
      expect(doctorFinished.billingAccess).toBeNull();
    } finally {
      await db
        .deleteFrom('Bill')
        .where('reservationId', '=', visitId)
        .execute();
      await db
        .deleteFrom('TreatmentComponent')
        .where('id', '=', treatmentComponentId)
        .execute();
      await db
        .deleteFrom('MedicalComponent')
        .where('id', '=', componentId)
        .execute();
      await db.deleteFrom('Asset').where('id', '=', assetId).execute();
    }
  });
});
