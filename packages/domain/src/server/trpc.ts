import { TRPCError, initTRPC } from '@trpc/server';
import SuperJSON from 'superjson';
import { ZodError } from 'zod';

import { getViewer, type Permission } from './common/access';
import * as errors from './common/errors';
import type { TRPCContext, TrpcContextSession } from './types';
import { extractOrganizationInfoFromSession } from './utils/organization';

export const createTRPCContext = async ({
  auth,
  db,
  headers,
  resHeaders,
}: TRPCContext): Promise<TrpcContextSession> => {
  const session = auth ? await auth.api.getSession({ headers }) : null;
  const organizationId = extractOrganizationInfoFromSession(session);

  const portalToken = headers
    .get('cookie')
    ?.match(/(?:^|;\s*)apxdenta_portal=([a-f0-9]{64})(?:;|$)/)?.[1];

  return { db, session, organizationId, portalToken, resHeaders };
};

export const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: SuperJSON,
  errorFormatter(opts) {
    return {
      ...opts.shape,
      data: {
        zodError:
          opts.error.code === 'BAD_REQUEST' &&
          opts.error.cause instanceof ZodError
            ? opts.error.cause
            : null,
        ...opts.shape.data,
      },
    };
  },
});

export const router = t.router;

export const publicProcedure = t.procedure;

export const protectedProcedure = publicProcedure.use(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }

  return next({
    ctx: {
      session: { ...ctx.session },
      viewer: await getViewer(ctx),
    },
  });
});

export const requirePermission = (permission: Permission) =>
  protectedProcedure.use(({ ctx, next }) => {
    if (!ctx.viewer.permissions[permission]) throw errors.forbidden();

    return next();
  });
