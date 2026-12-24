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

export type SeededDemoAccount = {
  userId: string;
  accountId: string;
  organizationId: string;
  memberId: string;
  email: string;
  userName: string;
};

export const ensureDefaultDemoAccount = async (
  db: DatabaseInstance,
  startedAt: Date,
): Promise<SeededDemoAccount> => {
  const existingUser = await db
    .selectFrom('user')
    .select(['id', 'email', 'name', 'emailVerified'])
    .where('email', '=', DEFAULT_DEMO_ACCOUNT.email)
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
    userName = DEFAULT_DEMO_ACCOUNT.name;

    await db
      .insertInto('user')
      .values({
        id: userId,
        name: userName,
        email: DEFAULT_DEMO_ACCOUNT.email,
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
      const hashedPassword = await hashPassword(DEFAULT_DEMO_ACCOUNT.password);

      await db
        .updateTable('account')
        .set({ password: hashedPassword, updatedAt: startedAt })
        .where('id', '=', accountId)
        .execute();
    }
  } else {
    accountId = randomUUID();
    const hashedPassword = await hashPassword(DEFAULT_DEMO_ACCOUNT.password);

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
