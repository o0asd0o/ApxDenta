import { z } from 'zod';

import { protectedProcedure, router } from '../../trpc';
import { markRead } from './handlers/db-operations/commands/mark-read.command';
import {
  listNotifications,
  unreadCount,
} from './handlers/db-operations/queries/inbox.query';

export default router({
  list: protectedProcedure
    .input(
      z
        .object({
          page: z.number().int().positive().default(1),
          perPage: z.number().int().min(1).max(50).default(12),
          unreadOnly: z.boolean().default(false),
        })
        .default({ page: 1, perPage: 12, unreadOnly: false }),
    )
    .query(async ({ ctx, input }) => ({
      status: 'SUCCESS' as const,
      data: await listNotifications(ctx.db, ctx.viewer, input),
    })),
  getUnreadCount: protectedProcedure.query(async ({ ctx }) => ({
    status: 'SUCCESS' as const,
    data: await unreadCount(ctx.db, ctx.viewer),
  })),
  markAsRead: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await markRead(ctx.db, ctx.viewer, input.id);

      return { status: 'SUCCESS' as const };
    }),
  markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
    await markRead(ctx.db, ctx.viewer);

    return { status: 'SUCCESS' as const };
  }),
});
