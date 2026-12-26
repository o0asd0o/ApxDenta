import { sql } from 'kysely';

import type { DatabaseInstance } from '@/db';
import type { Viewer } from '@/server/common/access';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

function inbox(db: DatabaseInstance, viewer: Viewer) {
  return db
    .selectFrom('Notification')
    .where('organizationId', '=', viewer.organizationId)
    .where('recipientUserId', '=', viewer.userId);
}

export function listNotifications(
  db: DatabaseInstance,
  viewer: Viewer,
  input: { page: number; perPage: number; unreadOnly: boolean },
) {
  const query = inbox(db, viewer)
    .select([
      'id',
      'title',
      'message',
      'type',
      'entityType',
      'entityId',
      'createdAt',
      'readAt',
      'metadata',
      sql<string>`metadata->>'reservationDate'`.as('reservationDate'),
    ])
    .$if(input.unreadOnly, (q) => q.where('readAt', 'is', null))
    .orderBy('createdAt', 'desc')
    .orderBy('id', 'desc');

  return executeWithOffsetPagination(query, input);
}

export async function unreadCount(db: DatabaseInstance, viewer: Viewer) {
  const row = await inbox(db, viewer)
    .where('readAt', 'is', null)
    .select((eb) => eb.fn.countAll().as('count'))
    .executeTakeFirstOrThrow();

  return Number(row.count);
}
