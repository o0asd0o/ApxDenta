import {
  saveMedicalRecordSchema as inputSchema,
  type SaveMedicalRecordInput,
} from '@repo/schemas';

import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { saveMedicalRecord } from './db-operations/commands/medical-record.command';

type Params = HandlerType<SaveMedicalRecordInput>;

const handler = async ({ ctx, input }: Params) => {
  if (!ctx.organizationId || !ctx.session)
    throw errors.unauthorized('Missing organization context');
  const viewer = await getViewer(ctx);

  const data = await saveMedicalRecord(
    ctx.db,
    viewer.organizationId,
    viewer.userId,
    input,
    viewer.permissions.billing,
  );

  return { status: 'SUCCESS' as const, data, count: 1, endCursor: null };
};

export { handler, inputSchema };
