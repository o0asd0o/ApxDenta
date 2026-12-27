import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import { permissionsFor, type Viewer } from '@/server/common/access';
import type { TrpcContextSession } from '@/server/types';

import { canViewTreatmentPrices } from './handlers/__helpers';
import treatments from './index';

describe('canViewTreatmentPrices', () => {
  const viewerFor = (role: Viewer['role']): Viewer => ({
    role,
    staffId: 'staff-1',
    staffStatus: 'ACTIVE',
    staffType: role === 'doctor' ? 'DOCTOR' : 'STAFF',
    isArchived: false,
    organizationId: 'org-1',
    userId: 'user-1',
    permissions: permissionsFor(role),
  });

  it('allows owner, admin, and genStaff to view treatment prices and blocks doctor', () => {
    expect(canViewTreatmentPrices(viewerFor('owner'))).toBe(true);
    expect(canViewTreatmentPrices(viewerFor('admin'))).toBe(true);
    expect(canViewTreatmentPrices(viewerFor('genStaff'))).toBe(true);
    expect(canViewTreatmentPrices(viewerFor('doctor'))).toBe(false);
  });
});

const databaseUrl = process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)(
  'treatments RBAC, assigned filtering, and strict zero pricing for doctor',
  () => {
    const db = createDb({ databaseUrl: databaseUrl ?? '' });
    const now = new Date();
    const orgId = crypto.randomUUID();
    const otherOrgId = crypto.randomUUID();
    const ownerUserId = crypto.randomUUID();
    const doctorUserId = crypto.randomUUID();
    const genStaffUserId = crypto.randomUUID();
    const doctorAccountId = crypto.randomUUID();
    const genStaffAccountId = crypto.randomUUID();

    let doctorStaffId = '';
    let otherDoctorStaffId = '';
    let assignedTreatmentId = '';
    let unassignedTreatmentId = '';
    let otherOrgTreatmentId = '';
    let componentId = '';

    const callerFor = (userId: string, organizationId = orgId) =>
      treatments.createCaller({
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
            name: 'Treatment Owner',
            email: `${ownerUserId}@example.invalid`,
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: doctorUserId,
            name: 'Treatment Doctor',
            email: `${doctorUserId}@example.invalid`,
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: genStaffUserId,
            name: 'Treatment Staff',
            email: `${genStaffUserId}@example.invalid`,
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
            name: 'Treatment Clinic',
            slug: orgId,
            createdAt: now,
            slogan: '',
          },
          {
            id: otherOrgId,
            name: 'Other Treatment Clinic',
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
            id: doctorAccountId,
            accountId: doctorUserId,
            providerId: 'credential',
            userId: doctorUserId,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: genStaffAccountId,
            accountId: genStaffUserId,
            providerId: 'credential',
            userId: genStaffUserId,
            createdAt: now,
            updatedAt: now,
          },
        ])
        .execute();

      const doctorStaff = await db
        .insertInto('Staff')
        .values({
          type: 'DOCTOR',
          firstName: 'Elena',
          lastName: 'Reyes',
          position: 'Dentist',
          contactNumber: '+63 917 111 2222',
          employmentType: 'FULL_TIME',
          email: `elena-${orgId}@example.invalid`,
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
          firstName: 'Marco',
          lastName: 'Cruz',
          position: 'Orthodontist',
          contactNumber: '+63 917 333 4444',
          employmentType: 'FULL_TIME',
          email: `marco-${orgId}@example.invalid`,
          organizationId: orgId,
          status: 'ACTIVE',
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      otherDoctorStaffId = otherDoctor.id;

      await db
        .insertInto('Staff')
        .values({
          type: 'STAFF',
          firstName: 'Nina',
          lastName: 'Lim',
          position: 'Front Desk',
          contactNumber: '+63 917 555 6666',
          employmentType: 'FULL_TIME',
          email: `nina-${orgId}@example.invalid`,
          organizationId: orgId,
          accountId: genStaffAccountId,
          status: 'ACTIVE',
          isArchived: false,
        })
        .execute();

      const medicalComponent = await db
        .insertInto('MedicalComponent')
        .values({
          name: 'Composite Resin',
          price: 450,
          organizationId: orgId,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      componentId = medicalComponent.id;

      const assigned = await db
        .insertInto('Treatment')
        .values({
          name: 'Composite Restoration',
          category: 'MEDICAL_SERVICE',
          visitType: 'SINGLE_VISIT',
          duration: 1,
          pricePerDuration: 1500,
          status: 'FINALIZED',
          organizationId: orgId,
          description: 'Tooth-colored filling',
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      assignedTreatmentId = assigned.id;

      await db
        .insertInto('TreatmentComponent')
        .values({
          medicalComponentId: componentId,
          quantity: 2,
          treatmentId: assignedTreatmentId,
          free: true,
          freeUpTo: 1,
        })
        .execute();

      const unassigned = await db
        .insertInto('Treatment')
        .values({
          name: 'Porcelain Veneer',
          category: 'COSMETIC_SERVICE',
          visitType: 'SINGLE_VISIT',
          duration: 2,
          pricePerDuration: 3200,
          status: 'FINALIZED',
          organizationId: orgId,
          description: 'Aesthetic veneer',
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      unassignedTreatmentId = unassigned.id;

      const otherOrgTreatment = await db
        .insertInto('Treatment')
        .values({
          name: 'Cross-Org Cleaning',
          category: 'MEDICAL_SERVICE',
          visitType: 'SINGLE_VISIT',
          duration: 1,
          pricePerDuration: 900,
          status: 'FINALIZED',
          organizationId: otherOrgId,
          description: 'Isolated org treatment',
          isArchived: false,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      otherOrgTreatmentId = otherOrgTreatment.id;

      await db
        .insertInto('_StaffAssignedTreatment')
        .values([
          { A: doctorStaffId, B: assignedTreatmentId },
          { A: otherDoctorStaffId, B: unassignedTreatmentId },
        ])
        .execute();
    });

    afterAll(async () => {
      await db
        .deleteFrom('_StaffAssignedTreatment')
        .where('A', 'in', [doctorStaffId, otherDoctorStaffId])
        .execute();
      await db
        .deleteFrom('TreatmentComponent')
        .where('treatmentId', 'in', [
          assignedTreatmentId,
          unassignedTreatmentId,
        ])
        .execute();
      await db
        .deleteFrom('MedicalComponent')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('Treatment')
        .where('organizationId', 'in', [orgId, otherOrgId])
        .execute();
      await db
        .deleteFrom('Staff')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('account')
        .where('id', 'in', [doctorAccountId, genStaffAccountId])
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
        .where('id', 'in', [ownerUserId, doctorUserId, genStaffUserId])
        .execute();
      await db.destroy();
    });

    it('blocks treatment mutations for doctor and genStaff', async () => {
      const doctorApi = callerFor(doctorUserId);
      const genStaffApi = callerFor(genStaffUserId);

      const createInput = {
        name: 'Unauthorized',
        category: 'MEDICAL_SERVICE' as const,
        visitType: 'SINGLE_VISIT' as const,
        duration: 1,
        pricePerduration: 1000,
        status: 'FINALIZED' as const,
        description: 'Blocked',
      };

      await expect(doctorApi.createTreatment(createInput)).rejects.toThrow(
        /FORBIDDEN|Forbidden|permission/i,
      );
      await expect(genStaffApi.createTreatment(createInput)).rejects.toThrow(
        /FORBIDDEN|Forbidden|permission/i,
      );
      await expect(
        doctorApi.duplicateTreatment({ treatmentId: assignedTreatmentId }),
      ).rejects.toThrow(/FORBIDDEN|Forbidden|permission/i);
      await expect(
        genStaffApi.archiveTreatment({ treatmentIds: [assignedTreatmentId] }),
      ).rejects.toThrow(/FORBIDDEN|Forbidden|permission/i);
    });

    it('strips all monetary fields including nested component prices and booking options for doctor', async () => {
      const doctorApi = callerFor(doctorUserId);

      const list = await doctorApi.getAllTreatments({
        status: 'ACTIVE',
        priceRange: [1000, 2000],
      });

      expect(list.data.map((t) => t.id).sort()).toEqual(
        [assignedTreatmentId, unassignedTreatmentId].sort(),
      );
      expect(JSON.stringify(list.data)).not.toMatch(
        /pricePerDuration|startingPrice|:"?(?:1500|3200)(?:\.00)?"?[,}]|₱/,
      );

      const detail = await doctorApi.getTreatment({ id: assignedTreatmentId });
      expect(detail.data.name).toBe('Composite Restoration');
      expect(detail.data.components[0]?.medicalComponent?.name).toBe(
        'Composite Resin',
      );
      expect(JSON.stringify(detail.data)).not.toMatch(
        /pricePerDuration|"price"|:"?(?:1500|450)(?:\.00)?"?[,}]|₱/,
      );

      const bookingOptions = await doctorApi.getReservationTreatmentOptions({
        staffId: doctorStaffId,
      });

      expect(bookingOptions.data.map((item) => item.id)).toEqual([
        assignedTreatmentId,
      ]);
      expect(JSON.stringify(bookingOptions.data)).not.toMatch(
        /pricePerDuration|startingPrice|:"?1500(?:\.00)?"?[,}]|₱/,
      );
    });

    it('filters assigned treatments using server viewer.staffId and enforces organization isolation', async () => {
      const doctorApi = callerFor(doctorUserId);

      const assignedList = await doctorApi.getAllTreatments({
        status: 'ACTIVE',
        assignedOnly: true,
        staffId: otherDoctorStaffId,
      });

      expect(assignedList.data.map((item) => item.id)).toEqual([
        assignedTreatmentId,
      ]);

      const assignedCount = await doctorApi.getTotalTreatments({
        status: 'ACTIVE',
        assignedOnly: true,
      });

      expect(assignedCount.data).toBe(1);

      const allCount = await doctorApi.getTotalTreatments({
        status: 'ACTIVE',
        assignedOnly: false,
      });

      expect(allCount.data).toBe(2);

      await expect(
        doctorApi.getTreatment({ id: otherOrgTreatmentId }),
      ).rejects.toThrow(/not found|NOT_FOUND/i);
    });

    it('preserves pricing for owner and genStaff read endpoints', async () => {
      const genStaffApi = callerFor(genStaffUserId);
      const ownerApi = callerFor(ownerUserId);

      const genList = await genStaffApi.getAllTreatments({ status: 'ACTIVE' });

      const restoration = genList.data.find(
        (t) => t.id === assignedTreatmentId,
      );

      expect(restoration?.pricePerDuration).toBe(1500);
      expect(restoration?.startingPrice).toBe(1500);

      const genDetail = await genStaffApi.getTreatment({
        id: assignedTreatmentId,
      });

      expect(genDetail.data.pricePerDuration).toBe(1500);
      expect(genDetail.data.components[0]?.medicalComponent?.price).toBe(450);

      const genBooking = await genStaffApi.getReservationTreatmentOptions({
        staffId: doctorStaffId,
      });

      expect(genBooking.data[0]?.pricePerDuration).toBe(1500);

      const ownerFiltered = await ownerApi.getAllTreatments({
        status: 'ACTIVE',
        priceRange: [1000, 2000],
      });

      expect(ownerFiltered.data.map((t) => t.id)).toEqual([
        assignedTreatmentId,
      ]);
    });
  },
);
