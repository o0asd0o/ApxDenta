import { randomUUID } from 'node:crypto';

import { hashPassword } from 'better-auth/crypto';

import type { DatabaseInstance } from '../client';

export const DEFAULT_DEMO_ACCOUNT = {
  email: 'demo@gmail.com',
  password: 'demopassword123!',
  name: 'Dr. Elena Mendoza',
  organizationName: 'ApxDenta Dental Studio',
  organizationSlug: 'apxdenta-demo-clinic',
  organizationSlogan: 'Precision Care, Confident Smiles',
  organizationAddress:
    'Unit 402, Ayala Triangle Gardens Tower 2, Makati City, Metro Manila',
  organizationLat: 14,
  organizationLong: 121,
} as const;

export const OWNER_DEMO_STAFF_KEY = 'dr-mendoza';

export type DemoStaffRole = 'doctor' | 'genStaff';

export type DemoStaffAccountSpec = {
  staffKey: string;
  email: string;
  password: string;
  name: string;
  role: DemoStaffRole;
};

export const DEMO_STAFF_ACCOUNTS: readonly DemoStaffAccountSpec[] = [
  {
    staffKey: 'dr-santos',
    email: 'doctor@apxdenta.demo',
    password: DEFAULT_DEMO_ACCOUNT.password,
    name: 'Dr. Rafael Santos',
    role: 'doctor',
  },
  {
    staffKey: 'staff-ramos',
    email: 'staff@apxdenta.demo',
    password: DEFAULT_DEMO_ACCOUNT.password,
    name: 'Katrina Ramos',
    role: 'genStaff',
  },
];

export type SeededDemoAccount = {
  userId: string;
  accountId: string;
  organizationId: string;
  memberId: string;
  email: string;
  userName: string;
};

export type SeededDemoStaffAccount = SeededDemoAccount & {
  staffKey: string;
  role: DemoStaffRole;
};

type CredentialUserSpec = {
  email: string;
  password: string;
  name: string;
};

const ensureVerifiedCredentialUser = async (
  db: DatabaseInstance,
  spec: CredentialUserSpec,
  startedAt: Date,
): Promise<{ userId: string; accountId: string; userName: string }> => {
  const existingUser = await db
    .selectFrom('user')
    .select(['id', 'email', 'name', 'emailVerified'])
    .where('email', '=', spec.email)
    .executeTakeFirst();

  let userId: string;
  let userName: string;

  if (existingUser) {
    userId = existingUser.id;
    userName = existingUser.name;

    if (!existingUser.emailVerified) {
      await db
        .updateTable('user')
        .set({ emailVerified: true, updatedAt: startedAt })
        .where('id', '=', userId)
        .execute();
    }
  } else {
    userId = randomUUID();
    userName = spec.name;

    await db
      .insertInto('user')
      .values({
        id: userId,
        name: userName,
        email: spec.email,
        emailVerified: true,
        image: null,
        createdAt: startedAt,
        updatedAt: startedAt,
      })
      .execute();
  }

  const existingCredentialAccount = await db
    .selectFrom('account')
    .select(['id', 'password'])
    .where('userId', '=', userId)
    .where('providerId', '=', 'credential')
    .executeTakeFirst();

  let accountId: string;

  if (existingCredentialAccount) {
    accountId = existingCredentialAccount.id;

    if (!existingCredentialAccount.password) {
      const hashedPassword = await hashPassword(spec.password);

      await db
        .updateTable('account')
        .set({ password: hashedPassword, updatedAt: startedAt })
        .where('id', '=', accountId)
        .execute();
    }
  } else {
    accountId = randomUUID();
    const hashedPassword = await hashPassword(spec.password);

    await db
      .insertInto('account')
      .values({
        id: accountId,
        accountId: userId,
        providerId: 'credential',
        userId,
        password: hashedPassword,
        createdAt: startedAt,
        updatedAt: startedAt,
      })
      .execute();
  }

  return { userId, accountId, userName };
};

export const ensureDefaultDemoAccount = async (
  db: DatabaseInstance,
  startedAt: Date,
): Promise<SeededDemoAccount> => {
  const { userId, accountId, userName } = await ensureVerifiedCredentialUser(
    db,
    DEFAULT_DEMO_ACCOUNT,
    startedAt,
  );

  const existingMembership = await db
    .selectFrom('member')
    .select(['id', 'organizationId'])
    .where('userId', '=', userId)
    .orderBy('createdAt', 'asc')
    .executeTakeFirst();

  if (existingMembership) {
    return {
      userId,
      accountId,
      organizationId: existingMembership.organizationId,
      memberId: existingMembership.id,
      email: DEFAULT_DEMO_ACCOUNT.email,
      userName,
    };
  }

  const existingOrg = await db
    .selectFrom('organization')
    .select('id')
    .where('slug', '=', DEFAULT_DEMO_ACCOUNT.organizationSlug)
    .executeTakeFirst();

  let organizationId: string;

  if (existingOrg) {
    organizationId = existingOrg.id;
  } else {
    organizationId = randomUUID();

    await db
      .insertInto('organization')
      .values({
        id: organizationId,
        name: DEFAULT_DEMO_ACCOUNT.organizationName,
        slug: DEFAULT_DEMO_ACCOUNT.organizationSlug,
        logo: null,
        createdAt: startedAt,
        metadata: null,
        address: DEFAULT_DEMO_ACCOUNT.organizationAddress,
        lat: DEFAULT_DEMO_ACCOUNT.organizationLat,
        long: DEFAULT_DEMO_ACCOUNT.organizationLong,
        slogan: DEFAULT_DEMO_ACCOUNT.organizationSlogan,
      })
      .execute();
  }

  const memberId = randomUUID();

  await db
    .insertInto('member')
    .values({
      id: memberId,
      organizationId,
      userId,
      role: 'owner',
      createdAt: startedAt,
    })
    .execute();

  return {
    userId,
    accountId,
    organizationId,
    memberId,
    email: DEFAULT_DEMO_ACCOUNT.email,
    userName,
  };
};

export const ensureDemoStaffAccounts = async (
  db: DatabaseInstance,
  organizationId: string,
  startedAt: Date,
): Promise<SeededDemoStaffAccount[]> => {
  const seeded: SeededDemoStaffAccount[] = [];

  for (const spec of DEMO_STAFF_ACCOUNTS) {
    const { userId, accountId, userName } = await ensureVerifiedCredentialUser(
      db,
      spec,
      startedAt,
    );

    const existingMembership = await db
      .selectFrom('member')
      .select(['id', 'role'])
      .where('organizationId', '=', organizationId)
      .where('userId', '=', userId)
      .executeTakeFirst();

    let memberId: string;

    if (existingMembership) {
      memberId = existingMembership.id;

      if (existingMembership.role !== spec.role) {
        await db
          .updateTable('member')
          .set({ role: spec.role })
          .where('id', '=', memberId)
          .execute();
      }
    } else {
      memberId = randomUUID();

      await db
        .insertInto('member')
        .values({
          id: memberId,
          organizationId,
          userId,
          role: spec.role,
          createdAt: startedAt,
        })
        .execute();
    }

    seeded.push({
      staffKey: spec.staffKey,
      userId,
      accountId,
      organizationId,
      memberId,
      email: spec.email,
      userName,
      role: spec.role,
    });
  }

  return seeded;
};
