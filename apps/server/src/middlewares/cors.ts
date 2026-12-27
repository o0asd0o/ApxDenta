import { rateLimiter } from 'hono-rate-limiter';
import { cors } from 'hono/cors';
import { v4 as uuidV4 } from 'uuid';

import { env } from '@/env';

import {
  createAuthCors,
  createTrpcCors,
  resolveCorsOrigins,
} from './cors-config';

const { authOrigins, trpcOrigins } = resolveCorsOrigins({
  publicWebUrl: env.PUBLIC_WEB_URL,
  publicPatientPortalUrl: env.PUBLIC_PATIENT_PORTAL_URL,
});

export const authCors = createAuthCors(authOrigins);

export const trpcCors = createTrpcCors(trpcOrigins);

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
  keyGenerator: () => uuidV4(),
});
