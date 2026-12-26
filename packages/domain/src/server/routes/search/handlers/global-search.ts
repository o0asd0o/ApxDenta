import { type GlobalSearchInput, globalSearchInputSchema } from '@repo/schemas';

import type { HandlerType } from '@/server/types';

import { getSearchAccess } from './db-operations/queries/get-search-access.query';
import { executeGlobalSearch } from './db-operations/queries/global-search.query';

const inputSchema = globalSearchInputSchema;

export type GlobalSearchProps = HandlerType<GlobalSearchInput>;

const handler = async ({ ctx, input }: GlobalSearchProps) => {
  const access = await getSearchAccess(ctx);

  const groups = await executeGlobalSearch({
    db: ctx.db,
    organizationId: access.organizationId,
    query: input.query,
    limitPerGroup: input.limitPerGroup,
    canViewOwnerEntities: access.canViewOwnerEntities,
    canBill: access.canBill,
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
