import { sql } from 'kysely';

import type { DatabaseInstance } from '@/db';

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const getActiveStaffByEmail = async (
  db: DatabaseInstance,
  email: string,
) => {
  const normalizedEmail = normalizeEmail(email);

  return db
    .selectFrom('Staff')
    .where(
      sql<string>`lower(trim(${sql.ref('Staff.email')}))`,
      '=',
      normalizedEmail,
    )
    .where((eb) =>
      eb.or([
        eb('Staff.isArchived', '=', false),
        eb('Staff.isArchived', 'is', null),
      ]),
    )
    .where('Staff.status', '=', 'ACTIVE')
    .select('Staff.id')
    .executeTakeFirst();
};

export const getInActiveStaffByEmail = async (
  db: DatabaseInstance,
  email: string,
) => {
  const normalizedEmail = normalizeEmail(email);

  const directInactiveStaff = await db
    .selectFrom('Staff')
    .where(
      sql<string>`lower(trim(${sql.ref('Staff.email')}))`,
      '=',
      normalizedEmail,
    )
    .where((eb) =>
      eb.or([
        eb('Staff.isArchived', '=', true),
        eb('Staff.status', 'is', null),
        eb('Staff.status', '!=', 'ACTIVE'),
      ]),
    )
    .select('Staff.id')
    .executeTakeFirst();

  if (directInactiveStaff?.id) {
    return directInactiveStaff;
  }

  return db
    .selectFrom('user')
    .innerJoin('account', 'account.userId', 'user.id')
    .innerJoin('Staff', 'Staff.accountId', 'account.id')
    .where(
      sql<string>`lower(trim(${sql.ref('user.email')}))`,
      '=',
      normalizedEmail,
    )
    .where((eb) =>
      eb.or([
        eb('Staff.isArchived', '=', true),
        eb('Staff.status', 'is', null),
        eb('Staff.status', '!=', 'ACTIVE'),
      ]),
    )
    .select('Staff.id')
    .distinct()
    .executeTakeFirst();
};

export const getInactiveStaffByUserId = async (
  db: DatabaseInstance,
  userId: string,
) => {
  return db
    .selectFrom('user')
    .innerJoin('account', 'account.userId', 'user.id')
    .innerJoin('Staff', 'Staff.accountId', 'account.id')
    .where('user.id', '=', userId)
    .where((eb) =>
      eb.or([
        eb('Staff.isArchived', '=', true),
        eb('Staff.status', 'is', null),
        eb('Staff.status', '!=', 'ACTIVE'),
      ]),
    )
    .select('Staff.id')
    .distinct()
    .executeTakeFirst();
};
