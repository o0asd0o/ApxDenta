import * as errors from '@/server/common/errors';
import type { TrpcContextSession } from '@/server/types';

export async function requireTreatment(
  { db, organizationId }: TrpcContextSession,
  id: string,
) {
  const row = await db
    .selectFrom('Treatment')
    .select('id')
    .where('id', '=', id)
    .where('organizationId', '=', organizationId)
    .executeTakeFirst();

  if (!row) throw errors.notFound('Treatment');
}
