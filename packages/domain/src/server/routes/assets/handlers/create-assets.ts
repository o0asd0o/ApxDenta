import { createAssetSchema as inputSchema } from '@repo/schemas';
import type { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { createAsset } from './db-operations/commands/save-asset.command';
import { getAccess } from './db-operations/queries/get-access.query';

export { inputSchema };

export const handler = async ({
  ctx,
  input,
}: HandlerType<z.infer<typeof inputSchema>>) => {
  const data = await createAsset(await getAccess(ctx, 'create'), input);

  return { status: 'SUCCESS' as const, data, count: 1, endCursor: null };
};
