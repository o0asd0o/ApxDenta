import { type GlobalSearchInput, globalSearchInputSchema } from '@repo/schemas';

import { getViewer } from '@/server/common/access';
import type { HandlerType } from '@/server/types';

import { executeGlobalSearch } from './db-operations/queries/global-search.query';

const inputSchema = globalSearchInputSchema;

export type GlobalSearchProps = HandlerType<GlobalSearchInput>;

const handler = async ({ ctx, input }: GlobalSearchProps) => {
  const access = await getViewer(ctx);

  const groups = await executeGlobalSearch({
    db: ctx.db,
    organizationId: access.organizationId,
    query: input.query,
    limitPerGroup: input.limitPerGroup,
    permissions: access.permissions,
  });

  const count = groups.reduce((total, group) => total + group.items.length, 0);

  return {
    status: 'SUCCESS' as const,
    data: {
      groups,
    },
    endCursor: null,
    count,
  };
};

export { handler, inputSchema };
