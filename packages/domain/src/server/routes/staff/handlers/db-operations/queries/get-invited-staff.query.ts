import { jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';

export const getInvitedStaffRecord = async (
  db: DatabaseInstance,
  staffId: string,
  invitationId: string,
) => {
  const [staff, invitation] = await Promise.all([
    db
      .selectFrom('Staff')
      .leftJoin('organization', 'organization.id', 'Staff.organizationId')
      .select((eb) => {
        return jsonObjectFrom(
          eb
            .selectFrom('File')
            .select(['File.url'])
            .whereRef('File.id', '=', 'Staff.avatarId'),
        ).as('avatar');
      })
      .select([
        'Staff.id',
        'Staff.firstName',
        'Staff.lastName',
        'Staff.email',
        'Staff.accountId',
        'Staff.organizationId',
        'Staff.status',
        'Staff.isArchived',
        'organization.name as organizationName',
      ])
      .where('Staff.id', '=', staffId)
      .executeTakeFirst(),
    db
      .selectFrom('invitation')
      .select(['id', 'organizationId', 'email', 'status', 'expiresAt'])
      .where('id', '=', invitationId)
      .executeTakeFirst(),
  ]);

  return { staff, invitation };
};
