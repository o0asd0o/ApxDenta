import * as errors from '@/server/common/errors';
import { protectedProcedure, router } from '@/server/trpc';

import * as globalSearch from './handlers/global-search';

const searchProcedure = protectedProcedure.use(async ({ next }) => {
  const result = await next();

  if (!result.ok && result.error.code === 'INTERNAL_SERVER_ERROR') {
    console.error('Global search failed', result.error.cause);
    throw errors.serverError('Could not complete the global search.');
  }

  return result;
});

export default router({
  global: searchProcedure
    .input(globalSearch.inputSchema)
    .query(globalSearch.handler),
});
