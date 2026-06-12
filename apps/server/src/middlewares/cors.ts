import { env } from '@/env';
import { rateLimiter } from 'hono-rate-limiter';
import { cors } from 'hono/cors';
import type { Context } from 'hono';

const trustedOrigins = [env.PUBLIC_WEB_URL].map((url) => new URL(url).origin);

export const authCors = cors({
  origin: trustedOrigins,
  credentials: true,
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['POST', 'GET', 'OPTIONS'],
  exposeHeaders: ['Content-Length'],
  maxAge: 600,
});

export const trpcCors = cors({
  origin: trustedOrigins,
  credentials: true,
});

export const optionsCors = cors({
  origin: '*',
  credentials: true,
  allowHeaders: ['*'],
  allowMethods: ['*'],
});

export const rateLimit = rateLimiter({
  windowMs: 5 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-6',
  keyGenerator: (c: Context) => {
    const forwardedFor = c.req.header('x-forwarded-for')?.split(',')[0]?.trim();

    return (
      forwardedFor ||
      c.req.header('x-real-ip') ||
      c.req.header('cf-connecting-ip') ||
      c.req.header('fly-client-ip') ||
      c.req.header('x-client-ip') ||
      c.req.header('user-agent') ||
      'anonymous'
    );
  },
});
