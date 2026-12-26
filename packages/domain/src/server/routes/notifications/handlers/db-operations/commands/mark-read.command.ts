import type { DatabaseInstance } from '@/db';
import type { Viewer } from '@/server/common/access';

export function markRead(db: DatabaseInstance, viewer: Viewer, id?: string) {
  const query = db
    .updateTable('Notification')
    .set({ readAt: new Date() })
    .where('organizationId', '=', viewer.organizationId)
    .where('recipientUserId', '=', viewer.userId)
    .where('readAt', 'is', null);

  return (id ? query.where('id', '=', id) : query).execute();
}
