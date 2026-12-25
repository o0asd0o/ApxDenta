import { timingSafeEqual } from 'node:crypto';

import { trpcServer } from '@hono/trpc-server';
import { Hono } from 'hono';
import { showRoutes } from 'hono/dev';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { requestId } from 'hono/request-id';

import type { AppType } from './__types';
import { api, auth } from './domains';
import { env } from './env';
import { authCors, rateLimit, trpcCors } from './middlewares/cors';

const SERVER_PATHS = {
  ALL: '*',
  BETTER_AUTH: '/api/auth/*',
  TRPC: '/trpc/*',
  UPLOAD: '/upload',
  CRON_RECURRING_EXPENSES: '/internal/cron/recurring-expenses',
} as const;

const isValidCronSecret = (provided: string | null, expected: string) => {
  if (!provided) return false;
  const encoder = new TextEncoder();
  const a = encoder.encode(provided);
  const b = encoder.encode(expected);

  if (a.length !== b.length) return false;

  return timingSafeEqual(a, b);
};

const app = new Hono<AppType>({ strict: false })
  .get('/', (c) => c.redirect(`${env.PUBLIC_WEB_URL}/login`))
  .get('/healthcheck', (c) => c.text('OK'))
  .use(SERVER_PATHS.ALL, requestId())
  .use(SERVER_PATHS.ALL, logger())
  .use(SERVER_PATHS.ALL, prettyJSON())
  .use(SERVER_PATHS.ALL, rateLimit)
  .post(SERVER_PATHS.CRON_RECURRING_EXPENSES, async (c) => {
    if (!env.CRON_SECRET) {
      return c.json(
        { status: 'ERROR', message: 'Cron endpoint is not configured.' },
        503,
      );
    }

    const authHeader = c.req.header('authorization');

    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

    const providedSecret = bearerToken ?? c.req.header('x-cron-secret') ?? null;

    if (!isValidCronSecret(providedSecret, env.CRON_SECRET)) {
      return c.json({ status: 'ERROR', message: 'Unauthorized.' }, 401);
    }

    const result = await api.materializeDueRecurringExpenses();

    return c.json({
      status: 'SUCCESS',
      ...result,
    });
  })
  .use(SERVER_PATHS.BETTER_AUTH, authCors)
  .on(['POST', 'GET'], SERVER_PATHS.BETTER_AUTH, (c) => auth.handler(c.req.raw))
  .use(SERVER_PATHS.TRPC, trpcCors)
  .use(
    SERVER_PATHS.TRPC,
    trpcServer({
      router: api.trpcRouter,
      createContext: (c) => api.createTRPCContext({ headers: c.req.headers }),
    }),
  );

if (process.env.NODE_ENV === 'development') {
  showRoutes(app, { verbose: true, colorize: true });
}

export default {
  port: env.SERVER_PORT,
  fetch: app.fetch,
  hostname: env.SERVER_HOST,
};
