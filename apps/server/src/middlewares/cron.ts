import { timingSafeEqual } from 'node:crypto';

import { createMiddleware } from 'hono/factory';

import type { AppType } from '@/__types';
import { env } from '@/env';

const isValidCronSecret = (provided: string | null, expected: string) => {
  if (!provided) return false;
  const encoder = new TextEncoder();
  const a = encoder.encode(provided);
  const b = encoder.encode(expected);

  if (a.length !== b.length) return false;

  return timingSafeEqual(a, b);
};

export const cronAuth = createMiddleware<AppType>(async (c, next) => {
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

  await next();
});
