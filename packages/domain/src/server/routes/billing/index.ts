import { protectedProcedure, router } from '@/server/trpc';

import * as comment from './handlers/comment';
import * as findReservations from './handlers/find-reservations';
import * as getBill from './handlers/get-bill';
import * as issue from './handlers/issue';
import * as list from './handlers/list';
import * as overview from './handlers/overview';
import * as pay from './handlers/pay';
import * as treatments from './handlers/treatments';

export default router({
  treatments: protectedProcedure
    .input(treatments.inputSchema)
    .query(treatments.handler),
  list: protectedProcedure.input(list.inputSchema).query(list.handler),
  getBill: protectedProcedure.input(getBill.inputSchema).query(getBill.handler),
  findReservations: protectedProcedure
    .input(findReservations.inputSchema)
    .query(findReservations.handler),
  overview: protectedProcedure
    .input(overview.inputSchema)
    .query(overview.handler),
  issue: protectedProcedure.input(issue.inputSchema).mutation(issue.handler),
  pay: protectedProcedure.input(pay.inputSchema).mutation(pay.handler),
  comment: protectedProcedure
    .input(comment.inputSchema)
    .mutation(comment.handler),
});
