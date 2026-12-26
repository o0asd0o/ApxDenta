import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';

import patients from './index';

const databaseUrl = process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)(
  'patients scope mine/all, metrics, safety alerts, and organization isolation',
  () => {
    const db = createDb({ databaseUrl: databaseUrl ?? '' });
    const now = new Date();
    const orgId = crypto.randomUUID();
    const otherOrgId = crypto.randomUUID();
    const ownerUserId = crypto.randomUUID();
    const doctorUserId = crypto.randomUUID();
    const doctorAccountId = crypto.randomUUID();

    let doctorStaffId = '';
    let otherDoctorStaffId = '';
    let treatmentId = '';
    let minePatientId = '';
    let otherDoctorPatientId = '';
    let archivedOnlyPatientId = '';
    let otherOrgPatientId = '';
    let createdByDoctorPatientId = '';

    const pastVisitTime = new Date(now.getTime() - 48 * 3_600_000);
    const futureVisitTime = new Date(now.getTime() + 48 * 3_600_000);

    const callerFor = (userId: string, organizationId = orgId) =>
      patients.createCaller({
        db,
        session: { user: { id: userId } } as TrpcContextSession['session'],
        organizationId,
      });

    beforeAll(async () => {
      await db
        .insertInto('user')
        .values([
          {
            id: ownerUserId,
            name: 'Patient Owner',
            email: `${ownerUserId}@example.invalid`,
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: doctorUserId,
            name: 'Patient Doctor',
            email: `${doctorUserId}@example.invalid`,
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('organization')
        .values([
          {
            id: orgId,
            name: 'Patient Clinic',
            slug: orgId,
            createdAt: now,
            slogan: '',
          },
          {
            id: otherOrgId,
            name: 'Other Patient Clinic',
            slug: otherOrgId,
            createdAt: now,
            slogan: '',
          },
        ])
        .execute();

      await db
        .insertInto('member')
        .values([
          {
            id: crypto.randomUUID(),
            organizationId: orgId,
            userId: ownerUserId,
            role: 'owner',
            createdAt: now,
          },
          {
            id: crypto.randomUUID(),
            organizationId: orgId,
            userId: doctorUserId,
            role: 'doctor',
            createdAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('account')
        .values({
          id: doctorAccountId,
          accountId: doctorUserId,
          providerId: 'credential',
          userId: doctorUserId,
          createdAt: now,
          updatedAt: now,
        })
        .execute();

      const doctorStaff = await db
        .insertInto('Staff')
        .values({
          type: 'DOCTOR',
          firstName: 'Rafael',
          lastName: 'Santos',
          position: 'Dentist',
          contactNumber: '+63 917 101 2020',
          employmentType: 'FULL_TIME',
          email: `rafael-${orgId}@example.invalid`,
          organizationId: orgId,
          accountId: doctorAccountId,
          status: 'ACTIVE',
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      doctorStaffId = doctorStaff.id;

      const otherDoctor = await db
        .insertInto('Staff')
        .values({
          type: 'DOCTOR',
          firstName: 'Bea',
          lastName: 'Garcia',
          position: 'Endodontist',
          contactNumber: '+63 917 303 4040',
          employmentType: 'FULL_TIME',
          email: `bea-${orgId}@example.invalid`,
          organizationId: orgId,
          status: 'ACTIVE',
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      otherDoctorStaffId = otherDoctor.id;

      const treatment = await db
        .insertInto('Treatment')
        .values({
          name: 'Oral Prophylaxis',
          category: 'MEDICAL_SERVICE',
          visitType: 'SINGLE_VISIT',
          duration: 1,
          pricePerDuration: 1200,
          status: 'FINALIZED',
          organizationId: orgId,
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      treatmentId = treatment.id;

      const basePatient = {
        phoneNumber: '+63 917 555 0000',
        address: 'Quezon City',
        age: 34,
        gender: 'FEMALE' as const,
        dentalCareStart: 'ABOUT_20' as const,
        lastDentalVisit: 'LESS_THAN_6_MONTHS' as const,
        oralHygieneDuration: 'ABOUNT_2_MINUTES' as const,
        washTeethFrequency: 'TWICE' as const,
        changeToothBrushFrequency: 'EVERY_3_MONTHS' as const,
        status: 'ACTIVE' as const,
      };

      const minePatient = await db
        .insertInto('Patient')
        .values({
          ...basePatient,
          firstName: 'Ana',
          lastName: 'Reyes',
          email: `ana-${orgId}@example.invalid`,
          organizationId: orgId,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      minePatientId = minePatient.id;

      const otherDocPatient = await db
        .insertInto('Patient')
        .values({
          ...basePatient,
          firstName: 'Ben',
          lastName: 'Torres',
          email: `ben-${orgId}@example.invalid`,
          organizationId: orgId,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      otherDoctorPatientId = otherDocPatient.id;

      const archivedPatient = await db
        .insertInto('Patient')
        .values({
          ...basePatient,
          firstName: 'Cara',
          lastName: 'Lopez',
          email: `cara-${orgId}@example.invalid`,
          organizationId: orgId,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      archivedOnlyPatientId = archivedPatient.id;

      const otherOrgPatient = await db
        .insertInto('Patient')
        .values({
          ...basePatient,
          firstName: 'Diego',
          lastName: 'Mendoza',
          email: `diego-${otherOrgId}@example.invalid`,
          organizationId: otherOrgId,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      otherOrgPatientId = otherOrgPatient.id;

      const doneReservation = await db
        .insertInto('Reservation')
        .values({
          status: 'DONE',
          staffId: doctorStaffId,
          patientId: minePatientId,
          initialTreatmentId: treatmentId,
          organizationId: orgId,
          duration: 60,
          startTime: pastVisitTime,
          endTime: new Date(pastVisitTime.getTime() + 3_600_000),
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      await db
        .insertInto('Reservation')
        .values([
          {
            status: 'PENDING',
            staffId: doctorStaffId,
            patientId: minePatientId,
            initialTreatmentId: treatmentId,
            organizationId: orgId,
            duration: 60,
            startTime: futureVisitTime,
            endTime: new Date(futureVisitTime.getTime() + 3_600_000),
            isArchived: false,
          },
          {
            status: 'DONE',
            staffId: otherDoctorStaffId,
            patientId: otherDoctorPatientId,
            initialTreatmentId: treatmentId,
            organizationId: orgId,
            duration: 60,
            startTime: pastVisitTime,
            endTime: new Date(pastVisitTime.getTime() + 3_600_000),
            isArchived: false,
          },
          {
            status: 'DONE',
            staffId: doctorStaffId,
            patientId: archivedOnlyPatientId,
            initialTreatmentId: treatmentId,
            organizationId: orgId,
            duration: 60,
            startTime: pastVisitTime,
            endTime: new Date(pastVisitTime.getTime() + 3_600_000),
            isArchived: true,
          },
        ])
        .execute();

      await db
        .insertInto('MedicalCheckup')
        .values({
          reservationId: doneReservation.id,
          patientRefId: minePatientId,
          status: 'LATEST',
          bloodPressureMm: 120,
          bloodPressureHg: 80,
          particularSickness: ['Hypertension'],
          allergies: ['Penicillin'],
          occlusi: 'NORMAL',
          torusPalatinus: 'NO',
          torusMandibularis: 'NO',
          palatum: 'NO',
          diastema: 'No',
          anomalous: 'No',
          record: {
            outcomes: [],
            summary: [
              {
                treatmentId,
                price: '2500.00',
                components: [],
                medicines: [],
              },
            ],
          },
        })
        .execute();
    });

    afterAll(async () => {
      await db
        .deleteFrom('MedicalCheckup')
        .where('patientRefId', '=', minePatientId)
        .execute();
      await db
        .deleteFrom('Reservation')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('Treatment')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('Patient')
        .where('organizationId', 'in', [orgId, otherOrgId])
        .execute();
      await db
        .deleteFrom('Staff')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('account')
        .where('id', '=', doctorAccountId)
        .execute();
      await db
        .deleteFrom('member')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('organization')
        .where('id', 'in', [orgId, otherOrgId])
        .execute();
      await db
        .deleteFrom('user')
        .where('id', 'in', [ownerUserId, doctorUserId])
        .execute();
      await db.destroy();
    });

    it('returns doctor scoped patients with metrics and safety alerts on scope=mine and all clinic patients on scope=all', async () => {
      const doctorApi = callerFor(doctorUserId);

      const mine = await doctorApi.getAllPatients({
        isActive: true,
        scope: 'mine',
      });

      expect(mine.data.map((p) => p.id)).toEqual([minePatientId]);
      expect(mine.data[0]?.totalTreatments).toBe(2);
      expect(mine.data[0]?.completedTreatments).toBe(1);
      expect(mine.data[0]?.lastVisit?.toISOString()).toBe(
        pastVisitTime.toISOString(),
      );
      expect(mine.data[0]?.nextAppointment?.toISOString()).toBe(
        futureVisitTime.toISOString(),
      );
      expect(mine.data[0]?.safetyAlerts).toEqual({
        allergies: ['Penicillin'],
        particularSickness: ['Hypertension'],
      });
      expect(JSON.stringify(mine.data)).not.toMatch(/₱|price|amount|bill/i);

      const mineTotal = await doctorApi.getTotalPatients({
        isActive: true,
        scope: 'mine',
      });

      expect(mineTotal.data.count).toBe(1);

      const all = await doctorApi.getAllPatients({
        isActive: true,
        scope: 'all',
      });

      expect(all.data.map((p) => p.id).sort()).toEqual(
        [minePatientId, otherDoctorPatientId, archivedOnlyPatientId].sort(),
      );

      const allTotal = await doctorApi.getTotalPatients({
        isActive: true,
        scope: 'all',
      });

      expect(allTotal.data.count).toBe(3);
    });

    it('returns empty list for unlinked user on scope=mine and enforces organization scoping', async () => {
      const ownerApi = callerFor(ownerUserId);
      const doctorApi = callerFor(doctorUserId);

      const ownerMine = await ownerApi.getAllPatients({
        isActive: true,
        scope: 'mine',
      });

      expect(ownerMine.data).toEqual([]);
      expect(ownerMine.count).toBe(0);

      const ownerMineTotal = await ownerApi.getTotalPatients({
        isActive: true,
        scope: 'mine',
      });

      expect(ownerMineTotal.data.count).toBe(0);

      const crossOrgPatient = await doctorApi.getPatient({
        patientId: otherOrgPatientId,
      });

      expect(crossOrgPatient.data).toBeUndefined();

      const crossOrgRecord = await doctorApi.getPatientRecord({
        patientId: otherOrgPatientId,
      });

      expect(crossOrgRecord.data).toBeUndefined();
    });

    it('redacts checkup.record.summary[].price for doctor while preserving it for owner', async () => {
      const doctorApi = callerFor(doctorUserId);
      const ownerApi = callerFor(ownerUserId);

      const doctorRecord = await doctorApi.getPatientRecord({
        patientId: minePatientId,
      });

      expect(doctorRecord.data?.checkups[0]?.record?.summary).toHaveLength(1);
      expect(
        doctorRecord.data?.checkups[0]?.record?.summary[0]?.treatmentId,
      ).toBe(treatmentId);
      expect(
        'price' in (doctorRecord.data?.checkups[0]?.record?.summary[0] ?? {}),
      ).toBe(false);
      expect(JSON.stringify(doctorRecord.data)).not.toMatch(/"price"|2500|₱/);

      const ownerRecord = await ownerApi.getPatientRecord({
        patientId: minePatientId,
      });

      expect(ownerRecord.data?.checkups[0]?.record?.summary[0]?.price).toBe(
        '2500.00',
      );
    });

    it('keeps patient registration intact for doctor', async () => {
      const doctorApi = callerFor(doctorUserId);

      const created = await doctorApi.createPatient({
        firstName: 'Walkin',
        lastName: 'Patient',
        email: `walkin-${orgId}@example.invalid`,
        phoneNumber: '+63 917 888 9999',
        address: 'Makati',
        age: 26,
        gender: 'MALE',
        dentalCareStart: 'TEENAGER',
        lastDentalVisit: 'A_YEAR_AGO',
        oralHygieneDuration: 'AROUND_1_MINUTE',
        washTeethFrequency: 'TWICE',
        changeToothBrushFrequency: 'EVERY_6_MONTHS',
        usingDentalFloss: true,
        usingMouthWash: false,
      });

      createdByDoctorPatientId = created.id;
      expect(createdByDoctorPatientId).toBeTruthy();

      const fetched = await doctorApi.getPatient({
        patientId: createdByDoctorPatientId,
      });

      expect(fetched.data?.firstName).toBe('Walkin');
    });
  },
);
