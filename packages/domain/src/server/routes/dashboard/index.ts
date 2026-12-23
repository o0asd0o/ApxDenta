import { protectedProcedure, router } from '@/server/trpc';

import * as getOverview from './handlers/get-overview';

const dashboard = router({
  getOverview: protectedProcedure
    .input(getOverview.inputSchema)
    .query(getOverview.handler),
});

export default dashboard;
