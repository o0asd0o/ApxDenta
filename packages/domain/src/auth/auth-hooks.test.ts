import type { GenericEndpointContext } from 'better-auth';
import { APIError } from 'better-auth/api';
import { hashPassword } from 'better-auth/crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import type { StaffStatus } from '@/db/prisma/out/enums';

import { createAuth } from './auth-server';
import {
  getActiveStaffByEmail,
  getInActiveStaffByEmail,
  getInactiveStaffByUserId,
} from './db-operations/staffs';

const databaseUrl =
  process.env.AUTH_TEST_DATABASE_URL ?? process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)(
  'auth hooks for inactive and archived staff on migrated PostgreSQL',
  () => {
    const db = createDb({ databaseUrl: databaseUrl ?? '' });

    const auth = createAuth({
      webUrl: 'https://clinic.example.test',
      authSecret: 'test-auth-secret-value-at-least-32-chars',
      googleCredentials: {
        clientId: 'test-google-client-id',
        clientSecret: 'test-google-client-secret',
      },
      db,
    });

    const orgId = crypto.randomUUID();
    const password = 'ValidPassword123!';
    const now = new Date();

    const ownerUserId = crypto.randomUUID();
    const activeDoctorUserId = crypto.randomUUID();
    const archivedDoctorUserId = crypto.randomUUID();
    const inactiveStaffUserId = crypto.randomUUID();
    const suspendedStaffUserId = crypto.randomUUID();
    const nullStatusStaffUserId = crypto.randomUUID();
    const renamedEmailInactiveUserId = crypto.randomUUID();

    const ownerEmail = `owner-${ownerUserId}@example.invalid`;
    const activeDoctorEmail = `active-doc-${activeDoctorUserId}@example.invalid`;
    const archivedDoctorEmail = `archived-doc-${archivedDoctorUserId}@example.invalid`;
    const inactiveStaffEmail = `inactive-staff-${inactiveStaffUserId}@example.invalid`;
    const suspendedStaffEmail = `suspended-staff-${suspendedStaffUserId}@example.invalid`;
    const nullStatusStaffEmail = `null-status-staff-${nullStatusStaffUserId}@example.invalid`;
    const renamedEmailUserEmail = `renamed-user-${renamedEmailInactiveUserId}@example.invalid`;

    const allUserIds = [
      ownerUserId,
      activeDoctorUserId,
      archivedDoctorUserId,
      inactiveStaffUserId,
      suspendedStaffUserId,
      nullStatusStaffUserId,
      renamedEmailInactiveUserId,
    ];

    const createdStaffIds: string[] = [];

    const seedCredentialUser = async (params: {
      userId: string;
      email: string;
      name: string;
      role: 'owner' | 'doctor' | 'genStaff';
      passwordHash: string;
      staff?: {
        email: string | null;
        isArchived: boolean;
        status: StaffStatus | null;
        type: 'DOCTOR' | 'STAFF';
      };
    }) => {
      const accountId = crypto.randomUUID();

      await db
        .insertInto('user')
        .values({
          id: params.userId,
          name: params.name,
          email: params.email,
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        })
        .execute();

      await db
        .insertInto('account')
        .values({
          id: accountId,
          accountId: `provider-account-${crypto.randomUUID()}`,
          providerId: 'credential',
          userId: params.userId,
          password: params.passwordHash,
          createdAt: now,
          updatedAt: now,
        })
        .execute();

      await db
        .insertInto('member')
        .values({
          id: crypto.randomUUID(),
          organizationId: orgId,
          userId: params.userId,
          role: params.role,
          createdAt: now,
        })
        .execute();

      if (params.staff) {
        const staffId = crypto.randomUUID();
        createdStaffIds.push(staffId);

        await db
          .insertInto('Staff')
          .values({
            id: staffId,
            type: params.staff.type,
            accountId,
            contactNumber: '09170000000',
            employmentType: 'FULL_TIME',
            firstName: params.name,
            lastName: 'Tester',
            position: params.staff.type === 'DOCTOR' ? 'Dentist' : 'Front Desk',
            email: params.staff.email,
            organizationId: orgId,
            isArchived: params.staff.isArchived,
            status: params.staff.status,
          })
          .execute();
      }
    };

    beforeAll(async () => {
      const passwordHash = await hashPassword(password);

      await db
        .insertInto('organization')
        .values({
          id: orgId,
          name: 'Auth Hook Clinic',
          slug: orgId,
          createdAt: now,
          slogan: 'Healthy Smiles',
        })
        .execute();

      await seedCredentialUser({
        userId: ownerUserId,
        email: ownerEmail,
        name: 'Owner',
        role: 'owner',
        passwordHash,
      });

      await seedCredentialUser({
        userId: activeDoctorUserId,
        email: activeDoctorEmail,
        name: 'Active',
        role: 'doctor',
        passwordHash,
        staff: {
          email: activeDoctorEmail,
          isArchived: false,
          status: 'ACTIVE',
          type: 'DOCTOR',
        },
      });

      await seedCredentialUser({
        userId: archivedDoctorUserId,
        email: archivedDoctorEmail,
        name: 'Archived',
        role: 'doctor',
        passwordHash,
        staff: {
          email: archivedDoctorEmail,
          isArchived: true,
          status: 'ACTIVE',
          type: 'DOCTOR',
        },
      });

      await seedCredentialUser({
        userId: inactiveStaffUserId,
        email: inactiveStaffEmail,
        name: 'Inactive',
        role: 'genStaff',
        passwordHash,
        staff: {
          email: inactiveStaffEmail,
          isArchived: false,
          status: 'INACTIVE',
          type: 'STAFF',
        },
      });

      await seedCredentialUser({
        userId: suspendedStaffUserId,
        email: suspendedStaffEmail,
        name: 'Suspended',
        role: 'genStaff',
        passwordHash,
        staff: {
          email: suspendedStaffEmail,
          isArchived: false,
          status: 'SUSPENDED',
          type: 'STAFF',
        },
      });

      await seedCredentialUser({
        userId: nullStatusStaffUserId,
        email: nullStatusStaffEmail,
        name: 'NullStatus',
        role: 'genStaff',
        passwordHash,
        staff: {
          email: nullStatusStaffEmail,
          isArchived: false,
          status: null,
          type: 'STAFF',
        },
      });

      await seedCredentialUser({
        userId: renamedEmailInactiveUserId,
        email: renamedEmailUserEmail,
        name: 'Renamed',
        role: 'doctor',
        passwordHash,
        staff: {
          email: `different-${renamedEmailInactiveUserId}@example.invalid`,
          isArchived: false,
          status: 'INACTIVE',
          type: 'DOCTOR',
        },
      });
    });

    afterAll(async () => {
      await db
        .deleteFrom('session')
        .where('userId', 'in', allUserIds)
        .execute();

      if (createdStaffIds.length > 0) {
        await db
          .deleteFrom('Staff')
          .where('id', 'in', createdStaffIds)
          .execute();
      }

      await db
        .deleteFrom('member')
        .where('organizationId', '=', orgId)
        .execute();
      await db
        .deleteFrom('account')
        .where('userId', 'in', allUserIds)
        .execute();
      await db.deleteFrom('organization').where('id', '=', orgId).execute();
      await db.deleteFrom('user').where('id', 'in', allUserIds).execute();
      await db.destroy();
    });

    it('resolves inactive and archived staff via account.id join and non-ACTIVE status', async () => {
      expect(await getInactiveStaffByUserId(db, ownerUserId)).toBeUndefined();
      expect(
        await getInactiveStaffByUserId(db, activeDoctorUserId),
      ).toBeUndefined();
      expect(
        await getInactiveStaffByUserId(db, archivedDoctorUserId),
      ).toBeDefined();
      expect(
        await getInactiveStaffByUserId(db, inactiveStaffUserId),
      ).toBeDefined();
      expect(
        await getInactiveStaffByUserId(db, suspendedStaffUserId),
      ).toBeDefined();
      expect(
        await getInactiveStaffByUserId(db, nullStatusStaffUserId),
      ).toBeDefined();
      expect(
        await getInactiveStaffByUserId(db, renamedEmailInactiveUserId),
      ).toBeDefined();
    });

    it('matches inactive and archived staff by email case-insensitively and via linked account', async () => {
      expect(await getActiveStaffByEmail(db, activeDoctorEmail)).toBeDefined();
      expect(
        await getActiveStaffByEmail(db, inactiveStaffEmail),
      ).toBeUndefined();
      expect(
        await getActiveStaffByEmail(db, archivedDoctorEmail),
      ).toBeUndefined();

      expect(await getInActiveStaffByEmail(db, ownerEmail)).toBeUndefined();
      expect(
        await getInActiveStaffByEmail(db, activeDoctorEmail),
      ).toBeUndefined();
      expect(
        await getInActiveStaffByEmail(
          db,
          `  ${archivedDoctorEmail.toUpperCase()}  `,
        ),
      ).toBeDefined();
      expect(
        await getInActiveStaffByEmail(db, inactiveStaffEmail.toUpperCase()),
      ).toBeDefined();
      expect(
        await getInActiveStaffByEmail(db, suspendedStaffEmail),
      ).toBeDefined();
      expect(
        await getInActiveStaffByEmail(db, renamedEmailUserEmail),
      ).toBeDefined();
    });

    it('blocks archived and inactive staff on email sign-in without creating sessions', async () => {
      for (const blockedEmail of [
        archivedDoctorEmail,
        inactiveStaffEmail,
        suspendedStaffEmail,
        nullStatusStaffEmail,
        renamedEmailUserEmail,
        inactiveStaffEmail.toUpperCase(),
      ]) {
        await expect(
          auth.api.signInEmail({
            body: {
              email: blockedEmail,
              password,
            },
          }),
        ).rejects.toMatchObject({
          status: 'UNAUTHORIZED',
          body: {
            message:
              'Your account is deactivated. Please contact admin for more information.',
          },
        });
      }

      const blockedSessions = await db
        .selectFrom('session')
        .where('userId', 'in', [
          archivedDoctorUserId,
          inactiveStaffUserId,
          suspendedStaffUserId,
          nullStatusStaffUserId,
          renamedEmailInactiveUserId,
        ])
        .select('id')
        .execute();

      expect(blockedSessions).toHaveLength(0);
    });

    it('throws APIError on session creation for archived and inactive staff', async () => {
      const authContext = await auth.$context;

      const endpointCtx = {
        headers: new Headers(),
        context: authContext,
      } as GenericEndpointContext;

      for (const blockedUserId of [
        archivedDoctorUserId,
        inactiveStaffUserId,
        suspendedStaffUserId,
        nullStatusStaffUserId,
      ]) {
        let caughtError: Error | undefined;

        try {
          await authContext.internalAdapter.createSession(
            blockedUserId,
            endpointCtx,
          );
        } catch (error) {
          caughtError = error instanceof Error ? error : undefined;
        }

        expect(caughtError).toBeInstanceOf(APIError);
        expect(caughtError).toMatchObject({
          status: 'UNAUTHORIZED',
          body: {
            message:
              'Your account is deactivated. Please contact admin for more information.',
          },
        });
      }

      const blockedSessions = await db
        .selectFrom('session')
        .where('userId', 'in', [
          archivedDoctorUserId,
          inactiveStaffUserId,
          suspendedStaffUserId,
          nullStatusStaffUserId,
        ])
        .select('id')
        .execute();

      expect(blockedSessions).toHaveLength(0);
    });

    it('allows active staff and unlinked owners on both email sign-in and session creation', async () => {
      const ownerSignIn = await auth.api.signInEmail({
        body: {
          email: ownerEmail,
          password,
        },
      });

      expect(ownerSignIn.user.id).toBe(ownerUserId);

      const doctorSignIn = await auth.api.signInEmail({
        body: {
          email: activeDoctorEmail,
          password,
        },
      });

      expect(doctorSignIn.user.id).toBe(activeDoctorUserId);

      const authContext = await auth.$context;

      const endpointCtx = {
        headers: new Headers(),
        context: authContext,
      } as GenericEndpointContext;

      const directSession = await authContext.internalAdapter.createSession(
        activeDoctorUserId,
        endpointCtx,
      );

      expect(directSession.userId).toBe(activeDoctorUserId);

      const persistedDoctorSession = await db
        .selectFrom('session')
        .where('id', '=', directSession.id)
        .select('activeOrganizationId')
        .executeTakeFirst();

      expect(persistedDoctorSession?.activeOrganizationId).toBe(orgId);

      const ownerSession = await authContext.internalAdapter.createSession(
        ownerUserId,
        endpointCtx,
      );

      expect(ownerSession.userId).toBe(ownerUserId);

      const persistedOwnerSession = await db
        .selectFrom('session')
        .where('id', '=', ownerSession.id)
        .select('activeOrganizationId')
        .executeTakeFirst();

      expect(persistedOwnerSession?.activeOrganizationId).toBe(orgId);
    });
  },
);
