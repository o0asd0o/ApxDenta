import * as errors from '@/server/common/errors';
import type { TrpcContextSession } from '@/server/types';

export async function requireStaff(
  { db, organizationId }: TrpcContextSession,
  id: string,
) {
  const row = await db
    .selectFrom('Staff')
    .select('id')
    .where('id', '=', id)
    .where('organizationId', '=', organizationId)
    .executeTakeFirst();

  if (!row) throw errors.notFound('Staff');
}
