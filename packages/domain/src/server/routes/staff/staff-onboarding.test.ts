import { TRPCError } from '@trpc/server';
import dayjs from 'dayjs';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const databaseUrl = vi.hoisted(() => {
  const configuredDatabaseUrl =
    process.env.STAFF_TEST_DATABASE_URL ??
    process.env.ACCOUNTS_TEST_DATABASE_URL ??
    process.env.SERVER_POSTGRES_URL;

  process.env.SERVER_AUTH_SECRET ??= 'test-auth-secret';
  process.env.SERVER_POSTGRES_URL ??=
    configuredDatabaseUrl ?? 'postgresql://localhost:5432/test';
  process.env.SERVER_GOOGLE_CLIENT_ID ??= 'test-google-client-id';
  process.env.SERVER_GOOGLE_CLIENT_SECRET ??= 'test-google-client-secret';
  process.env.SERVER_RESEND_EMAIL ??= 'noreply@apxdenta.test';
  process.env.SERVER_RESEND_API_KEY ??= 're_test_1234567890';
  process.env.AWS_BUCKET_REGION ??= 'ap-southeast-1';
  process.env.AWS_BUCKET_NAME ??= 'test-bucket';
  process.env.AWS_ACCESS_KEY ??= 'test-access-key';
  process.env.AWS_ACCESS_KEY_SECRET ??= 'test-access-secret';
  process.env.PUBLIC_WEB_URL ??= 'http://localhost:8085';

  return configuredDatabaseUrl;
});

import { createDb } from '@/db';
import { env } from '@/env';
import mailer from '@/server/common/lib/mailer';
import type { TrpcContextSession } from '@/server/types';

import staffs from './index';

describe.skipIf(!databaseUrl)(
  'staff onboarding, invitation validation, atomic tie, and resend/copy actions',
  () => {
    const db = createDb({ databaseUrl: databaseUrl ?? '' });
    const now = new Date();
    const orgId = crypto.randomUUID();
    const otherOrgId = crypto.randomUUID();
    const ownerUserId = crypto.randomUUID();
    const doctorUserId = crypto.randomUUID();
    const genStaffUserId = crypto.randomUUID();

    const createdUserIds: string[] = [
      ownerUserId,
      doctorUserId,
      genStaffUserId,
    ];

    const createdAccountIds: string[] = [];
    const createdStaffIds: string[] = [];
    const createdInvitationIds: string[] = [];

    const publicApi = staffs.createCaller({
      db,
      session: null,
      organizationId: null,
    });

    const ownerApi = staffs.createCaller({
      db,
      session: {
        user: {
          id: ownerUserId,
          name: 'Clinic Owner',
          email: `${ownerUserId}@example.invalid`,
        },
      } as TrpcContextSession['session'],
      organizationId: orgId,
    });

    const doctorApi = staffs.createCaller({
      db,
      session: {
        user: {
          id: doctorUserId,
          name: 'Existing Doctor',
          email: `${doctorUserId}@example.invalid`,
        },
      } as TrpcContextSession['session'],
      organizationId: orgId,
    });

    const genStaffApi = staffs.createCaller({
      db,
      session: {
        user: {
          id: genStaffUserId,
          name: 'Front Desk Staff',
          email: `${genStaffUserId}@example.invalid`,
        },
      } as TrpcContextSession['session'],
      organizationId: orgId,
    });

    const createStaffRow = async (overrides: {
      organizationId?: string;
      email?: string | null;
      type?: 'DOCTOR' | 'STAFF';
      status?: 'ACTIVE' | 'INACTIVE' | null;
      isArchived?: boolean;
      accountId?: string | null;
      firstName?: string;
      lastName?: string;
    }) => {
      const id = crypto.randomUUID();

      createdStaffIds.push(id);

      return db
        .insertInto('Staff')
        .values({
          id,
          type: overrides.type ?? 'DOCTOR',
          firstName: overrides.firstName ?? 'Elena',
          lastName: overrides.lastName ?? 'Reyes',
          contactNumber: '09171234567',
          employmentType: 'FULL_TIME',
          position: 'Dentist',
          email:
            overrides.email === undefined
              ? `${id}@example.invalid`
              : overrides.email,
          organizationId: overrides.organizationId ?? orgId,
          status: overrides.status === undefined ? 'ACTIVE' : overrides.status,
          isArchived: overrides.isArchived ?? false,
          accountId: overrides.accountId ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .returningAll()
        .executeTakeFirstOrThrow();
    };

    const createInvitationRow = async (params: {
      organizationId?: string;
      email: string;
      status?: string;
      expiresAt?: Date;
      role?: string;
    }) => {
      const id = crypto.randomUUID();

      createdInvitationIds.push(id);

      return db
        .insertInto('invitation')
        .values({
          id,
          organizationId: params.organizationId ?? orgId,
          email: params.email,
          role: params.role ?? 'doctor',
          status: params.status ?? 'pending',
          expiresAt: params.expiresAt ?? dayjs().add(7, 'day').toDate(),
          inviterId: ownerUserId,
        })
        .returningAll()
        .executeTakeFirstOrThrow();
    };

    const createUserWithAccount = async (email: string) => {
      const userId = crypto.randomUUID();
      const accountId = crypto.randomUUID();

      createdUserIds.push(userId);
      createdAccountIds.push(accountId);

      await db
        .insertInto('user')
        .values({
          id: userId,
          name: 'Invited Staff User',
          email,
          emailVerified: false,
          createdAt: now,
          updatedAt: now,
        })
        .execute();

      await db
        .insertInto('account')
        .values({
          id: accountId,
          accountId: userId,
          providerId: 'credential',
          userId,
          createdAt: now,
          updatedAt: now,
        })
        .execute();

      return { userId, accountId };
    };

    const expectTrpcError = async (
      promise: Promise<unknown>,
      code: TRPCError['code'],
    ) => {
      try {
        await promise;
        expect.unreachable(`Expected TRPCError with code ${code}`);
      } catch (error) {
        expect(error).toBeInstanceOf(TRPCError);
        expect((error as TRPCError).code).toBe(code);

        return error as TRPCError;
      }
    };

    beforeAll(async () => {
      await db
        .insertInto('user')
        .values([
          {
            id: ownerUserId,
            name: 'Clinic Owner',
            email: `${ownerUserId}@example.invalid`,
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: doctorUserId,
            name: 'Existing Doctor',
            email: `${doctorUserId}@example.invalid`,
            emailVerified: true,
            createdAt: now,
            updatedAt: now,
          },
          {
            id: genStaffUserId,
            name: 'Front Desk Staff',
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
            name: 'Bright Smile Dental Clinic',
            slug: orgId,
            createdAt: now,
            slogan: '',
            logo: 'https://example.invalid/logo.png',
          },
          {
            id: otherOrgId,
            name: 'Other Clinic',
            slug: otherOrgId,
            createdAt: now,
            slogan: '',
            logo: null,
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
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    afterAll(async () => {
      await db
        .deleteFrom('invitation')
        .where('organizationId', 'in', [orgId, otherOrgId])
        .execute();

      if (createdStaffIds.length > 0) {
        await db
          .deleteFrom('Staff')
          .where('id', 'in', createdStaffIds)
          .execute();
      }

      await db
        .deleteFrom('member')
        .where('organizationId', 'in', [orgId, otherOrgId])
        .execute();

      if (createdAccountIds.length > 0) {
        await db
          .deleteFrom('account')
          .where('id', 'in', createdAccountIds)
          .execute();
      }

      await db
        .deleteFrom('organization')
        .where('id', 'in', [orgId, otherOrgId])
        .execute();

      await db.deleteFrom('user').where('id', 'in', createdUserIds).execute();

      await db.destroy();
    });

    describe('public getInvitedStaff', () => {
      it('returns invited staff info and organizationName for a valid pending invitation', async () => {
        const email = `Valid.Doctor.${crypto.randomUUID()}@Example.Invalid`;

        const staff = await createStaffRow({
          email,
          firstName: 'Rafael',
          lastName: 'Santos',
        });

        const invitation = await createInvitationRow({
          email: email.toLowerCase(),
        });

        const result = await publicApi.getInvitedStaff({
          staffId: staff.id,
          invitationId: invitation.id,
        });

        expect(result.status).toBe('SUCCESS');
        expect(result.data).toEqual({
          firstName: 'Rafael',
          lastName: 'Santos',
          email,
          avatar: null,
          organizationName: 'Bright Smile Dental Clinic',
        });
      });

      it('rejects empty ids, invalid pairings, archived/inactive staff, expired, and accepted invites', async () => {
        await expectTrpcError(
          publicApi.getInvitedStaff({ staffId: '', invitationId: 'inv-1' }),
          'BAD_REQUEST',
        );

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: 'staff-1',
            invitationId: '   ',
          }),
          'BAD_REQUEST',
        );

        const email = `${crypto.randomUUID()}@example.invalid`;
        const staff = await createStaffRow({ email });

        const wrongOrgInvite = await createInvitationRow({
          organizationId: otherOrgId,
          email,
        });

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: staff.id,
            invitationId: wrongOrgInvite.id,
          }),
          'NOT_FOUND',
        );

        const wrongEmailInvite = await createInvitationRow({
          email: `mismatch-${crypto.randomUUID()}@example.invalid`,
        });

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: staff.id,
            invitationId: wrongEmailInvite.id,
          }),
          'NOT_FOUND',
        );

        const canceledInvite = await createInvitationRow({
          email,
          status: 'canceled',
        });

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: staff.id,
            invitationId: canceledInvite.id,
          }),
          'NOT_FOUND',
        );

        const expiredInvite = await createInvitationRow({
          email,
          expiresAt: dayjs().subtract(1, 'hour').toDate(),
        });

        const expiredError = await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: staff.id,
            invitationId: expiredInvite.id,
          }),
          'BAD_REQUEST',
        );

        expect(expiredError.message).toContain('expired');

        const acceptedInvite = await createInvitationRow({
          email,
          status: 'accepted',
        });

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: staff.id,
            invitationId: acceptedInvite.id,
          }),
          'CONFLICT',
        );

        const archivedEmail = `${crypto.randomUUID()}@example.invalid`;

        const archivedStaff = await createStaffRow({
          email: archivedEmail,
          isArchived: true,
        });

        const archivedInvite = await createInvitationRow({
          email: archivedEmail,
        });

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: archivedStaff.id,
            invitationId: archivedInvite.id,
          }),
          'NOT_FOUND',
        );

        const inactiveEmail = `${crypto.randomUUID()}@example.invalid`;

        const inactiveStaff = await createStaffRow({
          email: inactiveEmail,
          status: 'INACTIVE',
        });

        const inactiveInvite = await createInvitationRow({
          email: inactiveEmail,
        });

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: inactiveStaff.id,
            invitationId: inactiveInvite.id,
          }),
          'NOT_FOUND',
        );

        const nullStatusEmail = `${crypto.randomUUID()}@example.invalid`;

        const nullStatusStaff = await createStaffRow({
          email: nullStatusEmail,
          status: null,
        });

        const nullStatusInvite = await createInvitationRow({
          email: nullStatusEmail,
        });

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: nullStatusStaff.id,
            invitationId: nullStatusInvite.id,
          }),
          'NOT_FOUND',
        );

        const linkedEmail = `${crypto.randomUUID()}@example.invalid`;
        const { accountId } = await createUserWithAccount(linkedEmail);

        const linkedStaff = await createStaffRow({
          email: linkedEmail,
          accountId,
        });

        const linkedPendingInvite = await createInvitationRow({
          email: linkedEmail,
        });

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: linkedStaff.id,
            invitationId: linkedPendingInvite.id,
          }),
          'CONFLICT',
        );
      });
    });

    describe('public tieStaffToAccount', () => {
      it('awaits atomic commit for Staff.accountId, invitation.status, and member role', async () => {
        const doctorEmail = `doc-${crypto.randomUUID()}@example.invalid`;

        const doctorStaff = await createStaffRow({
          email: doctorEmail,
          type: 'DOCTOR',
        });

        const doctorInvite = await createInvitationRow({ email: doctorEmail });
        const doctorAccount = await createUserWithAccount(doctorEmail);

        const response = await publicApi.tieStaffToAccount({
          staffId: doctorStaff.id,
          userId: doctorAccount.userId,
          invitationId: doctorInvite.id,
        });

        expect(response.status).toBe('SUCCESS');

        const [updatedStaff, updatedInvite, createdMember] = await Promise.all([
          db
            .selectFrom('Staff')
            .select(['accountId'])
            .where('id', '=', doctorStaff.id)
            .executeTakeFirstOrThrow(),
          db
            .selectFrom('invitation')
            .select(['status'])
            .where('id', '=', doctorInvite.id)
            .executeTakeFirstOrThrow(),
          db
            .selectFrom('member')
            .select(['role'])
            .where('organizationId', '=', orgId)
            .where('userId', '=', doctorAccount.userId)
            .executeTakeFirstOrThrow(),
        ]);

        expect(updatedStaff.accountId).toBe(doctorAccount.accountId);
        expect(updatedInvite.status).toBe('accepted');
        expect(createdMember.role).toBe('doctor');

        const staffEmail = `staff-${crypto.randomUUID()}@example.invalid`;

        const genStaffRow = await createStaffRow({
          email: staffEmail,
          type: 'STAFF',
        });

        const genStaffInvite = await createInvitationRow({
          email: staffEmail,
          role: 'genStaff',
        });

        const genStaffAccount = await createUserWithAccount(staffEmail);

        await publicApi.tieStaffToAccount({
          staffId: genStaffRow.id,
          userId: genStaffAccount.userId,
          invitationId: genStaffInvite.id,
        });

        const genStaffMember = await db
          .selectFrom('member')
          .select(['role'])
          .where('organizationId', '=', orgId)
          .where('userId', '=', genStaffAccount.userId)
          .executeTakeFirstOrThrow();

        expect(genStaffMember.role).toBe('genStaff');

        await expectTrpcError(
          publicApi.tieStaffToAccount({
            staffId: doctorStaff.id,
            userId: doctorAccount.userId,
            invitationId: doctorInvite.id,
          }),
          'CONFLICT',
        );
      });

      it('rejects expired invites, mismatched user emails, missing accounts, and concurrent double-tie', async () => {
        const expiredEmail = `expired-${crypto.randomUUID()}@example.invalid`;
        const expiredStaff = await createStaffRow({ email: expiredEmail });

        const expiredInvite = await createInvitationRow({
          email: expiredEmail,
          expiresAt: dayjs().subtract(10, 'minute').toDate(),
        });

        const expiredUser = await createUserWithAccount(expiredEmail);

        const expiredError = await expectTrpcError(
          publicApi.tieStaffToAccount({
            staffId: expiredStaff.id,
            userId: expiredUser.userId,
            invitationId: expiredInvite.id,
          }),
          'BAD_REQUEST',
        );

        expect(expiredError.message).toContain('expired');

        const mismatchEmail = `expected-${crypto.randomUUID()}@example.invalid`;
        const mismatchStaff = await createStaffRow({ email: mismatchEmail });

        const mismatchInvite = await createInvitationRow({
          email: mismatchEmail,
        });

        const wrongEmailUser = await createUserWithAccount(
          `other-${crypto.randomUUID()}@example.invalid`,
        );

        await expectTrpcError(
          publicApi.tieStaffToAccount({
            staffId: mismatchStaff.id,
            userId: wrongEmailUser.userId,
            invitationId: mismatchInvite.id,
          }),
          'BAD_REQUEST',
        );

        await expectTrpcError(
          publicApi.tieStaffToAccount({
            staffId: mismatchStaff.id,
            userId: crypto.randomUUID(),
            invitationId: mismatchInvite.id,
          }),
          'BAD_REQUEST',
        );

        const raceEmail = `race-${crypto.randomUUID()}@example.invalid`;
        const raceStaff = await createStaffRow({ email: raceEmail });
        const raceInvite = await createInvitationRow({ email: raceEmail });
        const raceUser = await createUserWithAccount(raceEmail);

        const results = await Promise.allSettled([
          publicApi.tieStaffToAccount({
            staffId: raceStaff.id,
            userId: raceUser.userId,
            invitationId: raceInvite.id,
          }),
          publicApi.tieStaffToAccount({
            staffId: raceStaff.id,
            userId: raceUser.userId,
            invitationId: raceInvite.id,
          }),
        ]);

        const fulfilled = results.filter((item) => item.status === 'fulfilled');
        const rejected = results.filter((item) => item.status === 'rejected');

        expect(fulfilled).toHaveLength(1);
        expect(rejected).toHaveLength(1);
        expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(
          TRPCError,
        );
        expect(
          ((rejected[0] as PromiseRejectedResult).reason as TRPCError).code,
        ).toBe('CONFLICT');

        const members = await db
          .selectFrom('member')
          .select(['id'])
          .where('organizationId', '=', orgId)
          .where('userId', '=', raceUser.userId)
          .execute();

        expect(members).toHaveLength(1);
      });
    });

    describe('staffProcedure resendStaffInvitation and getStaffInviteLink', () => {
      it('enforces staff permission on both resend and copy link endpoints', async () => {
        const staff = await createStaffRow({
          email: `perm-${crypto.randomUUID()}@example.invalid`,
        });

        await expectTrpcError(
          doctorApi.resendStaffInvitation({ staffId: staff.id }),
          'FORBIDDEN',
        );
        await expectTrpcError(
          genStaffApi.resendStaffInvitation({ staffId: staff.id }),
          'FORBIDDEN',
        );
        await expectTrpcError(
          doctorApi.getStaffInviteLink({ staffId: staff.id }),
          'FORBIDDEN',
        );
        await expectTrpcError(
          genStaffApi.getStaffInviteLink({ staffId: staff.id }),
          'FORBIDDEN',
        );
      });

      it('resends invitation by canceling prior pending invite, emailing once, and returning PUBLIC_WEB_URL link', async () => {
        const sendEmailSpy = vi
          .spyOn(mailer, 'sendEmail')
          .mockResolvedValue(undefined);

        const email = `resend-${crypto.randomUUID()}@example.invalid`;
        const staff = await createStaffRow({ email, type: 'DOCTOR' });
        const initialInvite = await createInvitationRow({ email });

        const result = await ownerApi.resendStaffInvitation({
          staffId: staff.id,
        });

        expect(result.status).toBe('SUCCESS');
        expect(result.data.invitationId).not.toBe(initialInvite.id);
        expect(result.data.inviteUrl).toBe(
          `${env.PUBLIC_WEB_URL.replace(/\/+$/, '')}/register?staffId=${staff.id}&invitationId=${result.data.invitationId}`,
        );
        expect(sendEmailSpy).toHaveBeenCalledTimes(1);
        expect(sendEmailSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            template: 'staff-account-confirmation',
            to: email,
          }),
        );

        const oldInviteRow = await db
          .selectFrom('invitation')
          .select(['status'])
          .where('id', '=', initialInvite.id)
          .executeTakeFirstOrThrow();

        expect(oldInviteRow.status).toBe('canceled');

        await expectTrpcError(
          publicApi.getInvitedStaff({
            staffId: staff.id,
            invitationId: initialInvite.id,
          }),
          'NOT_FOUND',
        );

        const newCheck = await publicApi.getInvitedStaff({
          staffId: staff.id,
          invitationId: result.data.invitationId,
        });

        expect(newCheck.data.organizationName).toBe(
          'Bright Smile Dental Clinic',
        );
      });

      it('copies existing unexpired invite without sending email and refreshes expired invites cleanly', async () => {
        const sendEmailSpy = vi
          .spyOn(mailer, 'sendEmail')
          .mockResolvedValue(undefined);

        const email = `copy-${crypto.randomUUID()}@example.invalid`;
        const staff = await createStaffRow({ email, type: 'STAFF' });
        const validInvite = await createInvitationRow({ email });

        const copiedExisting = await ownerApi.getStaffInviteLink({
          staffId: staff.id,
        });

        expect(copiedExisting.data.invitationId).toBe(validInvite.id);
        expect(copiedExisting.data.inviteUrl).toBe(
          `${env.PUBLIC_WEB_URL.replace(/\/+$/, '')}/register?staffId=${staff.id}&invitationId=${validInvite.id}`,
        );
        expect(sendEmailSpy).not.toHaveBeenCalled();

        const expiredEmail = `copy-expired-${crypto.randomUUID()}@example.invalid`;
        const expiredStaff = await createStaffRow({ email: expiredEmail });

        const expiredInvite = await createInvitationRow({
          email: expiredEmail,
          expiresAt: dayjs().subtract(1, 'day').toDate(),
        });

        const refreshed = await ownerApi.getStaffInviteLink({
          staffId: expiredStaff.id,
        });

        expect(refreshed.data.invitationId).not.toBe(expiredInvite.id);
        expect(sendEmailSpy).not.toHaveBeenCalled();

        const verifiedRefreshed = await publicApi.getInvitedStaff({
          staffId: expiredStaff.id,
          invitationId: refreshed.data.invitationId,
        });

        expect(verifiedRefreshed.data.email).toBe(expiredEmail);
      });

      it('rejects resend and copy for linked, archived, inactive, or cross-organization staff', async () => {
        const linkedEmail = `linked-${crypto.randomUUID()}@example.invalid`;
        const { accountId } = await createUserWithAccount(linkedEmail);

        const linkedStaff = await createStaffRow({
          email: linkedEmail,
          accountId,
        });

        await expectTrpcError(
          ownerApi.resendStaffInvitation({ staffId: linkedStaff.id }),
          'CONFLICT',
        );
        await expectTrpcError(
          ownerApi.getStaffInviteLink({ staffId: linkedStaff.id }),
          'CONFLICT',
        );

        const archivedStaff = await createStaffRow({
          email: `archived-${crypto.randomUUID()}@example.invalid`,
          isArchived: true,
        });

        await expectTrpcError(
          ownerApi.resendStaffInvitation({ staffId: archivedStaff.id }),
          'BAD_REQUEST',
        );
        await expectTrpcError(
          ownerApi.getStaffInviteLink({ staffId: archivedStaff.id }),
          'BAD_REQUEST',
        );

        const nullStatusStaff = await createStaffRow({
          email: `null-status-${crypto.randomUUID()}@example.invalid`,
          status: null,
        });

        await expectTrpcError(
          ownerApi.resendStaffInvitation({ staffId: nullStatusStaff.id }),
          'BAD_REQUEST',
        );
        await expectTrpcError(
          ownerApi.getStaffInviteLink({ staffId: nullStatusStaff.id }),
          'BAD_REQUEST',
        );

        const otherOrgStaff = await createStaffRow({
          organizationId: otherOrgId,
          email: `other-org-${crypto.randomUUID()}@example.invalid`,
        });

        await expectTrpcError(
          ownerApi.resendStaffInvitation({ staffId: otherOrgStaff.id }),
          'NOT_FOUND',
        );
        await expectTrpcError(
          ownerApi.getStaffInviteLink({ staffId: otherOrgStaff.id }),
          'NOT_FOUND',
        );
      });

      it('creates general staff with empty assigned services and empty days off cleanly', async () => {
        const sendEmailSpy = vi
          .spyOn(mailer, 'sendEmail')
          .mockResolvedValue(undefined);

        const email = `genstaff-create-${crypto.randomUUID()}@example.invalid`;

        await ownerApi.createStaff({
          type: 'STAFF',
          staffInfo: {
            firstName: 'Liza',
            lastName: 'Ramos',
            email,
            phoneNumber: '09171234567',
            type: 'FULL_TIME',
          },
          assignedServices: {
            cosmeticServices: [],
            treatmentService: [],
          },
          dayOffs: {
            dayOffs: [],
          },
          workingHours: {},
        });

        const createdStaff = await db
          .selectFrom('Staff')
          .select(['id', 'email', 'type'])
          .where('organizationId', '=', orgId)
          .where('email', '=', email)
          .executeTakeFirstOrThrow();

        createdStaffIds.push(createdStaff.id);

        expect(createdStaff.type).toBe('STAFF');
        expect(sendEmailSpy).toHaveBeenCalledTimes(1);
      });
    });
  },
);
