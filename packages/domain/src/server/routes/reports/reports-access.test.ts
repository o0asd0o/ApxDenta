import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';

import reportsRouter from './index';

const databaseUrl =
  process.env.ACCOUNTS_TEST_DATABASE_URL ?? process.env.DATABASE_URL;

describe.skipIf(!databaseUrl)(
  'reports role access, doctor self-scoping, and zero monetary values',
  () => {
    const db = createDb({ databaseUrl: databaseUrl ?? '' });
    const suffix = crypto.randomUUID().slice(0, 8);
    const orgId = crypto.randomUUID();
    const ownerUserId = crypto.randomUUID();
    const doctorAUserId = crypto.randomUUID();
    const doctorAAccountId = crypto.randomUUID();
    const doctorBUserId = crypto.randomUUID();
    const doctorBAccountId = crypto.randomUUID();
    const unlinkedDoctorUserId = crypto.randomUUID();
    const genStaffUserId = crypto.randomUUID();
    const genStaffAccountId = crypto.randomUUID();

    const staffDoctorAId = crypto.randomUUID();
    const staffDoctorBId = crypto.randomUUID();
    const staffGenId = crypto.randomUUID();

    const treatCleaningId = crypto.randomUUID();
    const treatPeerOnlyId = crypto.randomUUID();
    const setAlphaId = crypto.randomUUID();
    const setBetaId = crypto.randomUUID();
    const assetId = crypto.randomUUID();
    const stockId = crypto.randomUUID();
    const conditionAId = crypto.randomUUID();
    const conditionBId = crypto.randomUUID();

    const patientSharedId = crypto.randomUUID();
    const patientDoctorAOnlyId = crypto.randomUUID();
    const patientPeerOnlyId = crypto.randomUUID();

    const resDoctorASharedId = crypto.randomUUID();
    const resDoctorAOnlyId = crypto.randomUUID();
    const resDoctorBSharedId = crypto.randomUUID();
    const resDoctorBPeerOnlyId = crypto.randomUUID();

    const checkupDoctorASharedId = crypto.randomUUID();
    const checkupDoctorBSharedId = crypto.randomUUID();
    const checkupDoctorBPeerOnlyId = crypto.randomUUID();

    const certDoctorAId = crypto.randomUUID();
    const certDoctorBId = crypto.randomUUID();
    const certGenStaffId = crypto.randomUUID();

    const now = new Date('2026-12-20T10:00:00.000Z');

    const rangeInput = {
      from: new Date('2026-12-01T00:00:00.000Z'),
      until: new Date('2026-12-31T00:00:00.000Z'),
      timeZone: 'UTC',
    };

    const callerFor = (userId: string) =>
      reportsRouter.createCaller({
        db,
        organizationId: orgId,
        session: { user: { id: userId } } as TrpcContextSession['session'],
      });

    beforeAll(async () => {
      await db
        .insertInto('organization')
        .values({
          id: orgId,
          name: `Reports Test Clinic ${suffix}`,
          slug: `reports-test-${suffix}`,
          slogan: 'Test',
          createdAt: now,
        })
        .execute();

      await db
        .insertInto('user')
        .values([
          {
            id: ownerUserId,
            email: `owner-${suffix}@example.invalid`,
            name: 'Owner User',
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: doctorAUserId,
            email: `doc-a-${suffix}@example.invalid`,
            name: 'Dr. Alice Self',
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: doctorBUserId,
            email: `doc-b-${suffix}@example.invalid`,
            name: 'Dr. Bruno Peer',
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: unlinkedDoctorUserId,
            email: `doc-unlinked-${suffix}@example.invalid`,
            name: 'Dr. Unlinked',
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: genStaffUserId,
            email: `staff-${suffix}@example.invalid`,
            name: 'Gina Frontdesk',
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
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
            userId: doctorAUserId,
            role: 'doctor',
            createdAt: now,
          },
          {
            id: crypto.randomUUID(),
            organizationId: orgId,
            userId: doctorBUserId,
            role: 'doctor',
            createdAt: now,
          },
          {
            id: crypto.randomUUID(),
            organizationId: orgId,
            userId: unlinkedDoctorUserId,
            role: 'doctor',
            createdAt: now,
          },
          {
            id: crypto.randomUUID(),
            organizationId: orgId,
            userId: genStaffUserId,
            role: 'genStaff',
            createdAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('account')
        .values([
          {
            id: doctorAAccountId,
            accountId: `acc-doc-a-${suffix}`,
            providerId: 'credential',
            userId: doctorAUserId,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: doctorBAccountId,
            accountId: `acc-doc-b-${suffix}`,
            providerId: 'credential',
            userId: doctorBUserId,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: genStaffAccountId,
            accountId: `acc-staff-${suffix}`,
            providerId: 'credential',
            userId: genStaffUserId,
            createdAt: now,
            updatedAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('Staff')
        .values([
          {
            id: staffDoctorAId,
            type: 'DOCTOR',
            accountId: doctorAAccountId,
            firstName: 'Alice',
            lastName: 'Self',
            contactNumber: '09170000001',
            employmentType: 'FULL_TIME',
            position: 'Dentist',
            status: 'ACTIVE',
            isArchived: false,
            organizationId: orgId,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: staffDoctorBId,
            type: 'DOCTOR',
            accountId: doctorBAccountId,
            firstName: 'Bruno',
            lastName: 'Peer',
            contactNumber: '09170000002',
            employmentType: 'FULL_TIME',
            position: 'Specialist',
            status: 'ACTIVE',
            isArchived: false,
            organizationId: orgId,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: staffGenId,
            type: 'STAFF',
            accountId: genStaffAccountId,
            firstName: 'Gina',
            lastName: 'Frontdesk',
            contactNumber: '09170000003',
            employmentType: 'FULL_TIME',
            position: 'Receptionist',
            status: 'ACTIVE',
            isArchived: false,
            organizationId: orgId,
            createdAt: now,
            updatedAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('Treatment')
        .values([
          {
            id: treatCleaningId,
            name: `Self Cleaning ${suffix}`,
            category: 'MEDICAL_SERVICE',
            visitType: 'SINGLE_VISIT',
            duration: 60,
            pricePerDuration: 2500,
            status: 'FINALIZED',
            organizationId: orgId,
            description: 'Cleaning',
            isArchived: false,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: treatPeerOnlyId,
            name: `Peer Veneers ${suffix}`,
            category: 'COSMETIC_SERVICE',
            visitType: 'SINGLE_VISIT',
            duration: 90,
            pricePerDuration: 18500,
            status: 'FINALIZED',
            organizationId: orgId,
            description: 'Veneers',
            isArchived: false,
            createdAt: now,
            updatedAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('PeripheralSet')
        .values([
          {
            id: setAlphaId,
            name: `Operatory Alpha ${suffix}`,
            isActive: true,
            organizationId: orgId,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: setBetaId,
            name: `Operatory Beta ${suffix}`,
            isActive: true,
            organizationId: orgId,
            createdAt: now,
            updatedAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('Asset')
        .values({
          id: assetId,
          name: `Main Cash ${suffix}`,
          color: '#10b981',
          icon: 'wallet',
          currentAmount: '100000',
          userId: ownerUserId,
          organizationId: orgId,
          createdAt: now,
          updatedAt: now,
        })
        .execute();

      await db
        .insertInto('Stock')
        .values({
          id: stockId,
          name: `Chlorhexidine ${suffix}`,
          sku: `SKU-${suffix}`,
          category: 'ANTISEPTIC',
          status: 'LOW_STOCK',
          quantity: 3,
          unit: 'bottle',
          unitPrice: 450,
          organizationId: orgId,
          createdAt: now,
          updatedAt: now,
        })
        .execute();

      await db
        .insertInto('ToothCondition')
        .values([
          {
            id: conditionAId,
            code: `CA-${suffix.slice(0, 4)}`,
            name: `Self Caries ${suffix}`,
          },
          {
            id: conditionBId,
            code: `CB-${suffix.slice(0, 4)}`,
            name: `Peer Fracture ${suffix}`,
          },
        ])
        .execute();

      await db
        .insertInto('Patient')
        .values([
          {
            id: patientSharedId,
            firstName: 'Shared',
            lastName: `Patient ${suffix}`,
            email: `shared-${suffix}@example.invalid`,
            phoneNumber: '09171000001',
            address: '123 Clinic St',
            age: 34,
            gender: 'FEMALE',
            dentalCareStart: 'TEENAGER',
            lastDentalVisit: 'LESS_THAN_6_MONTHS',
            oralHygieneDuration: 'ABOUNT_2_MINUTES',
            washTeethFrequency: 'TWICE',
            changeToothBrushFrequency: 'EVERY_3_MONTHS',
            usingDentalFloss: true,
            usingMouthWash: false,
            status: 'ACTIVE',
            organizationId: orgId,
            createdAt: new Date('2026-10-01T00:00:00.000Z'),
            updatedAt: now,
          },
          {
            id: patientDoctorAOnlyId,
            firstName: 'SelfOnly',
            lastName: `Patient ${suffix}`,
            email: `self-only-${suffix}@example.invalid`,
            phoneNumber: '09171000002',
            address: '124 Clinic St',
            age: 29,
            gender: 'MALE',
            dentalCareStart: 'ABOUT_20',
            lastDentalVisit: 'A_YEAR_AGO',
            oralHygieneDuration: 'ABOUNT_2_MINUTES',
            washTeethFrequency: 'TWICE',
            changeToothBrushFrequency: 'EVERY_3_MONTHS',
            usingDentalFloss: false,
            usingMouthWash: false,
            status: 'NEW',
            organizationId: orgId,
            createdAt: new Date('2026-12-05T00:00:00.000Z'),
            updatedAt: now,
          },
          {
            id: patientPeerOnlyId,
            firstName: 'PeerOnly',
            lastName: `Patient ${suffix}`,
            email: `peer-only-${suffix}@example.invalid`,
            phoneNumber: '09171000003',
            address: '125 Clinic St',
            age: 45,
            gender: 'MALE',
            dentalCareStart: 'ABOUT_30',
            lastDentalVisit: 'A_YEAR_AGO',
            oralHygieneDuration: 'AROUND_1_MINUTE',
            washTeethFrequency: 'ONCE',
            changeToothBrushFrequency: 'EVERY_6_MONTHS',
            usingDentalFloss: false,
            usingMouthWash: false,
            status: 'ACTIVE',
            organizationId: orgId,
            createdAt: new Date('2026-12-06T00:00:00.000Z'),
            updatedAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('Reservation')
        .values([
          {
            id: resDoctorASharedId,
            organizationId: orgId,
            staffId: staffDoctorAId,
            patientId: patientSharedId,
            initialTreatmentId: treatCleaningId,
            peripheralSetId: setAlphaId,
            status: 'DONE',
            duration: 60,
            startTime: new Date('2026-12-10T09:00:00.000Z'),
            endTime: new Date('2026-12-10T10:00:00.000Z'),
            isArchived: false,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: resDoctorAOnlyId,
            organizationId: orgId,
            staffId: staffDoctorAId,
            patientId: patientDoctorAOnlyId,
            initialTreatmentId: treatCleaningId,
            peripheralSetId: setAlphaId,
            status: 'PENDING',
            duration: 30,
            startTime: new Date('2026-12-11T09:00:00.000Z'),
            endTime: new Date('2026-12-11T09:30:00.000Z'),
            isArchived: false,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: resDoctorBSharedId,
            organizationId: orgId,
            staffId: staffDoctorBId,
            patientId: patientSharedId,
            initialTreatmentId: treatPeerOnlyId,
            peripheralSetId: setAlphaId,
            status: 'DONE',
            duration: 120,
            startTime: new Date('2026-12-15T09:00:00.000Z'),
            endTime: new Date('2026-12-15T11:00:00.000Z'),
            isArchived: false,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: resDoctorBPeerOnlyId,
            organizationId: orgId,
            staffId: staffDoctorBId,
            patientId: patientPeerOnlyId,
            initialTreatmentId: treatPeerOnlyId,
            peripheralSetId: setBetaId,
            status: 'DONE',
            duration: 90,
            startTime: new Date('2026-12-16T09:00:00.000Z'),
            endTime: new Date('2026-12-16T10:30:00.000Z'),
            isArchived: false,
            createdAt: now,
            updatedAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('MedicalCheckup')
        .values([
          {
            id: checkupDoctorASharedId,
            reservationId: resDoctorASharedId,
            patientRefId: patientSharedId,
            status: 'LATEST',
            bloodPressureMm: 120,
            bloodPressureHg: 80,
            particularSickness: ['None'],
            allergies: ['Penicillin'],
            occlusi: 'NORMAL',
            torusPalatinus: 'NO',
            torusMandibularis: 'NO',
            palatum: 'NO',
            diastema: 'None',
            anomalous: 'None',
            recordedAt: new Date('2026-12-10T10:00:00.000Z'),
            createdAt: new Date('2026-12-10T09:30:00.000Z'),
            updatedAt: now,
          },
          {
            id: checkupDoctorBSharedId,
            reservationId: resDoctorBSharedId,
            patientRefId: patientSharedId,
            status: 'LATEST',
            bloodPressureMm: 155,
            bloodPressureHg: 95,
            particularSickness: ['Hypertension'],
            allergies: ['Latex'],
            occlusi: 'CROSS',
            torusPalatinus: 'NO',
            torusMandibularis: 'NO',
            palatum: 'NO',
            diastema: 'None',
            anomalous: 'None',
            recordedAt: new Date('2026-12-15T11:00:00.000Z'),
            createdAt: new Date('2026-12-15T10:00:00.000Z'),
            updatedAt: now,
          },
          {
            id: checkupDoctorBPeerOnlyId,
            reservationId: resDoctorBPeerOnlyId,
            patientRefId: patientPeerOnlyId,
            status: 'LATEST',
            bloodPressureMm: 160,
            bloodPressureHg: 100,
            particularSickness: ['Diabetes'],
            allergies: ['Sulfa'],
            occlusi: 'STEEP',
            torusPalatinus: 'NO',
            torusMandibularis: 'NO',
            palatum: 'NO',
            diastema: 'None',
            anomalous: 'None',
            recordedAt: new Date('2026-12-16T10:30:00.000Z'),
            createdAt: new Date('2026-12-16T09:30:00.000Z'),
            updatedAt: now,
          },
        ])
        .execute();

      await db
        .insertInto('MedicalService')
        .values([
          {
            id: crypto.randomUUID(),
            medicalCheckupId: checkupDoctorASharedId,
            treatmentId: treatCleaningId,
            toothConditionId: conditionAId,
            organizationId: orgId,
            approved: true,
            status: 'DONE',
          },
          {
            id: crypto.randomUUID(),
            medicalCheckupId: checkupDoctorBSharedId,
            treatmentId: treatPeerOnlyId,
            toothConditionId: conditionBId,
            organizationId: orgId,
            approved: true,
            status: 'PENDING',
          },
          {
            id: crypto.randomUUID(),
            medicalCheckupId: checkupDoctorBPeerOnlyId,
            treatmentId: treatPeerOnlyId,
            toothConditionId: conditionBId,
            organizationId: orgId,
            approved: true,
            status: 'PENDING',
          },
        ])
        .execute();

      await db
        .insertInto('Bill')
        .values([
          {
            assetId,
            reservationId: resDoctorASharedId,
            billType: 'TREATMENT_FEE',
            amount: 12345,
            status: 'PAID',
            paymentType: 'CASH',
            methodName: 'Cash',
            paidAt: new Date('2026-12-10T10:30:00.000Z'),
            createdAt: new Date('2026-12-10T10:15:00.000Z'),
          },
          {
            assetId,
            reservationId: resDoctorBPeerOnlyId,
            billType: 'TREATMENT_FEE',
            amount: 54321,
            status: 'PAID',
            paymentType: 'CASH',
            methodName: 'Cash',
            paidAt: new Date('2026-12-16T11:00:00.000Z'),
            createdAt: new Date('2026-12-16T10:45:00.000Z'),
          },
        ])
        .execute();

      await db
        .insertInto('StaffCertification')
        .values([
          {
            id: certDoctorAId,
            staffId: staffDoctorAId,
            name: `PRC License Self ${suffix}`,
            issuer: 'PRC',
            issueDate: new Date('2024-01-01T00:00:00.000Z'),
            expiryDate: new Date('2027-01-15T00:00:00.000Z'),
            createdAt: now,
            updatedAt: now,
          },
          {
            id: certDoctorBId,
            staffId: staffDoctorBId,
            name: `PRC License Peer ${suffix}`,
            issuer: 'PRC',
            issueDate: new Date('2021-01-01T00:00:00.000Z'),
            expiryDate: new Date('2025-01-01T00:00:00.000Z'),
            createdAt: now,
            updatedAt: now,
          },
          {
            id: certGenStaffId,
            staffId: staffGenId,
            name: `Front Desk Cert ${suffix}`,
            issuer: 'Clinic',
            issueDate: new Date('2024-01-01T00:00:00.000Z'),
            expiryDate: new Date('2028-01-01T00:00:00.000Z'),
            createdAt: now,
            updatedAt: now,
          },
        ])
        .execute();
    });

    afterAll(async () => {
      await db
        .deleteFrom('Bill')
        .where('reservationId', 'in', [
          resDoctorASharedId,
          resDoctorAOnlyId,
          resDoctorBSharedId,
          resDoctorBPeerOnlyId,
        ])
        .execute();
      await db
        .deleteFrom('MedicalService')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('MedicalCheckup')
        .where('id', 'in', [
          checkupDoctorASharedId,
          checkupDoctorBSharedId,
          checkupDoctorBPeerOnlyId,
        ])
        .execute();
      await db
        .deleteFrom('Reservation')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('StaffCertification')
        .where('id', 'in', [certDoctorAId, certDoctorBId, certGenStaffId])
        .execute();
      await db
        .deleteFrom('Patient')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('Stock')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('Asset')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('PeripheralSet')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('Treatment')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('ToothCondition')
        .where('id', 'in', [conditionAId, conditionBId])
        .execute();
      await db
        .deleteFrom('Staff')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('member')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('account')
        .where('id', 'in', [
          doctorAAccountId,
          doctorBAccountId,
          genStaffAccountId,
        ])
        .execute();
      await db.deleteFrom('organization').where('id', '=', orgId).execute();
      await db
        .deleteFrom('user')
        .where('id', 'in', [
          ownerUserId,
          doctorAUserId,
          doctorBUserId,
          unlinkedDoctorUserId,
          genStaffUserId,
        ])
        .execute();
      await db.destroy();
    });

    it('rejects doctors without a linked Staff profile on all report queries', async () => {
      const api = callerFor(unlinkedDoctorUserId);
      const denied = { code: 'FORBIDDEN' };

      await expect(api.getAccess({})).rejects.toMatchObject(denied);
      await expect(api.getClinical(rangeInput)).rejects.toMatchObject(denied);
      await expect(api.getPatients(rangeInput)).rejects.toMatchObject(denied);
      await expect(api.getProviders(rangeInput)).rejects.toMatchObject(denied);
    });

    it('self-scopes every report query for doctors and strips all peer data and monetary values', async () => {
      const api = callerFor(doctorAUserId);
      const denied = { code: 'FORBIDDEN' };

      const access = await api.getAccess({});
      expect(access.data.role).toBe('doctor');
      expect(access.data.isSelfScoped).toBe(true);
      expect(access.data.permissions).toEqual({
        canViewClinic: true,
        canViewProviders: true,
        canViewFinance: false,
        canViewPhysicalAsset: false,
      });

      await expect(api.getFinancial(rangeInput)).rejects.toMatchObject(denied);
      await expect(
        api.getFinancialLedger({ ...rangeInput, page: 1, perPage: 10 }),
      ).rejects.toMatchObject(denied);
      await expect(api.getInventory(rangeInput)).rejects.toMatchObject(denied);
      await expect(
        api.getInventoryStocks({ page: 1, perPage: 10 }),
      ).rejects.toMatchObject(denied);

      const clinical = await api.getClinical(rangeInput);
      expect(clinical.data.canViewFinance).toBe(false);
      expect(clinical.data.summary.totalReservations).toBe(2);
      expect(clinical.data.summary.completedReservations).toBe(1);
      expect(clinical.data.summary.proposedServices).toBe(1);
      expect(clinical.data.treatments.map((t) => t.id)).toEqual([
        treatCleaningId,
      ]);
      expect(clinical.data.treatments[0]?.billedTotal).toBeNull();
      expect(clinical.data.treatments[0]?.collectedTotal).toBeNull();
      expect(clinical.data.toothConditions.map((c) => c.id)).toEqual([
        conditionAId,
      ]);
      expect(clinical.data.recentEncounters).toHaveLength(2);
      expect(
        clinical.data.recentEncounters.every(
          (row) => row.doctorName === 'Alice Self',
        ),
      ).toBe(true);

      const clinicalTreatments = await api.getClinicalTreatments({
        ...rangeInput,
        page: 1,
        perPage: 10,
      });

      expect(clinicalTreatments.canViewFinance).toBe(false);
      expect(clinicalTreatments.data.map((t) => t.id)).toEqual([
        treatCleaningId,
      ]);
      expect(clinicalTreatments.data[0]?.billedTotal).toBeNull();
      expect(clinicalTreatments.data[0]?.collectedTotal).toBeNull();

      const peerTreatmentSearch = await api.getClinicalTreatments({
        ...rangeInput,
        search: 'Peer Veneers',
        page: 1,
        perPage: 10,
      });

      expect(peerTreatmentSearch.data).toEqual([]);

      const patients = await api.getPatients(rangeInput);
      expect(patients.data.summary.totalPatients).toBe(2);
      expect(patients.data.patients.map((p) => p.id).sort()).toEqual(
        [patientDoctorAOnlyId, patientSharedId].sort(),
      );

      const sharedPatientRow = patients.data.patients.find(
        (p) => p.id === patientSharedId,
      );

      expect(sharedPatientRow?.visitsInPeriod).toBe(1);
      expect(sharedPatientRow?.totalVisits).toBe(1);
      expect(sharedPatientRow?.allergies).toEqual(['Penicillin']);
      expect(sharedPatientRow?.latestBp).toBe('120/80');
      expect(sharedPatientRow?.elevatedBp).toBe(false);
      expect(sharedPatientRow?.pendingServicesCount).toBe(0);
      expect(patients.data.medicalAlerts.topAllergies).toEqual([
        { label: 'Penicillin', count: 1 },
      ]);

      const allRegistry = await api.getPatientsRegistry({
        ...rangeInput,
        filter: 'ALL',
        page: 1,
        perPage: 10,
      });

      expect(allRegistry.data.map((p) => p.id).sort()).toEqual(
        [patientDoctorAOnlyId, patientSharedId].sort(),
      );

      const peerPatientSearch = await api.getPatientsRegistry({
        ...rangeInput,
        search: 'PeerOnly',
        page: 1,
        perPage: 10,
      });

      expect(peerPatientSearch.data).toEqual([]);

      const alertRegistry = await api.getPatientsRegistry({
        ...rangeInput,
        filter: 'ALERTS',
        page: 1,
        perPage: 10,
      });

      expect(alertRegistry.data.map((p) => p.id)).toEqual([patientSharedId]);
      expect(alertRegistry.data[0]?.allergies).toEqual(['Penicillin']);

      const recallRegistry = await api.getPatientsRegistry({
        ...rangeInput,
        filter: 'RECALL',
        page: 1,
        perPage: 10,
      });

      expect(recallRegistry.data.some((p) => p.id === patientPeerOnlyId)).toBe(
        false,
      );

      const providers = await api.getProviders(rangeInput);
      expect(providers.data.canViewFinance).toBe(false);
      expect(providers.data.summary.totalDoctorsCount).toBe(1);
      expect(providers.data.summary.activeDoctorsCount).toBe(1);
      expect(providers.data.summary.averageBilledPerChairHour).toBeNull();
      expect(providers.data.summary.totalChairHours).toBe(1.5);
      expect(providers.data.doctors).toHaveLength(1);
      expect(providers.data.doctors[0]?.id).toBe(staffDoctorAId);
      expect(providers.data.doctors[0]?.billedTotal).toBeNull();
      expect(providers.data.doctors[0]?.billedPerChairHour).toBeNull();
      expect(providers.data.doctors[0]?.collectedTotal).toBeNull();

      const alphaSet = providers.data.peripheralSets.find(
        (s) => s.id === setAlphaId,
      );

      const betaSet = providers.data.peripheralSets.find(
        (s) => s.id === setBetaId,
      );

      expect(alphaSet?.totalVisits).toBe(2);
      expect(alphaSet?.bookedHours).toBe(1.5);
      expect(alphaSet?.utilizationShare).toBe(100);
      expect(betaSet?.totalVisits).toBe(0);
      expect(betaSet?.bookedHours).toBe(0);

      expect(providers.data.certifications.map((c) => c.id)).toEqual([
        certDoctorAId,
      ]);

      const providerDoctors = await api.getProviderDoctors({
        ...rangeInput,
        page: 1,
        perPage: 10,
      });

      expect(providerDoctors.canViewFinance).toBe(false);
      expect(providerDoctors.data).toHaveLength(1);
      expect(providerDoctors.data[0]?.id).toBe(staffDoctorAId);
      expect(providerDoctors.data[0]?.billedTotal).toBeNull();
      expect(providerDoctors.data[0]?.billedPerChairHour).toBeNull();
      expect(providerDoctors.data[0]?.collectedTotal).toBeNull();

      const peerDoctorSearch = await api.getProviderDoctors({
        ...rangeInput,
        search: 'Bruno',
        page: 1,
        perPage: 10,
      });

      expect(peerDoctorSearch.data).toEqual([]);

      const serialized = JSON.stringify([
        clinical,
        clinicalTreatments,
        patients,
        allRegistry,
        providers,
        providerDoctors,
      ]);

      expect(serialized).not.toContain('12345');
      expect(serialized).not.toContain('54321');
      expect(serialized).not.toContain('18500');
      expect(serialized).not.toContain('2500');
      expect(serialized).not.toContain('Bruno Peer');
      expect(serialized).not.toContain('PeerOnly');
      expect(serialized).not.toContain('Peer Veneers');
    });

    it('restricts genStaff to Clinical, Patients, and Inventory only and blocks Providers and Financial', async () => {
      const api = callerFor(genStaffUserId);
      const denied = { code: 'FORBIDDEN' };

      const access = await api.getAccess({});
      expect(access.data.role).toBe('genStaff');
      expect(access.data.isSelfScoped).toBe(false);
      expect(access.data.permissions).toEqual({
        canViewClinic: true,
        canViewProviders: false,
        canViewFinance: false,
        canViewPhysicalAsset: true,
      });

      await expect(api.getProviders(rangeInput)).rejects.toMatchObject(denied);
      await expect(
        api.getProviderDoctors({ ...rangeInput, page: 1, perPage: 10 }),
      ).rejects.toMatchObject(denied);
      await expect(api.getFinancial(rangeInput)).rejects.toMatchObject(denied);
      await expect(
        api.getFinancialLedger({ ...rangeInput, page: 1, perPage: 10 }),
      ).rejects.toMatchObject(denied);

      const clinical = await api.getClinical(rangeInput);
      expect(clinical.data.canViewFinance).toBe(false);
      expect(clinical.data.summary.totalReservations).toBe(4);
      expect(
        clinical.data.treatments.every((t) => t.billedTotal === null),
      ).toBe(true);

      const patients = await api.getPatients(rangeInput);
      expect(patients.data.summary.totalPatients).toBe(3);

      const inventory = await api.getInventory(rangeInput);
      expect(inventory.data.canViewFinance).toBe(false);
      expect(inventory.data.summary.supplyCostRatio).toBeNull();
      expect(inventory.data.stocks.some((s) => s.id === stockId)).toBe(true);

      const stocks = await api.getInventoryStocks({
        status: 'ALERTS',
        page: 1,
        perPage: 10,
      });

      expect(stocks.data.some((s) => s.id === stockId)).toBe(true);
    });

    it('gives owner clinic-wide visibility across all five reports including financial metrics', async () => {
      const api = callerFor(ownerUserId);

      const access = await api.getAccess({});
      expect(access.data.permissions).toEqual({
        canViewClinic: true,
        canViewProviders: true,
        canViewFinance: true,
        canViewPhysicalAsset: true,
      });

      const providers = await api.getProviders(rangeInput);
      expect(providers.data.canViewFinance).toBe(true);
      expect(providers.data.doctors).toHaveLength(2);
      expect(providers.data.certifications).toHaveLength(3);
      expect(providers.data.summary.averageBilledPerChairHour).toBeGreaterThan(
        0,
      );

      const financial = await api.getFinancial(rangeInput);
      expect(financial.data.summary.collectedRevenue).toBe(66666);
    });
  },
);
