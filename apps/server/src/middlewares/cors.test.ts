import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';

import { parseServerEnv } from '@/env-schema';

import {
  createAuthCors,
  createTrpcCors,
  resolveCorsOrigins,
} from './cors-config';

const createBaseServerEnv = (
  overrides: Partial<NodeJS.ProcessEnv> = {},
): NodeJS.ProcessEnv => ({
  SERVER_AUTH_SECRET: 'test-auth-secret',
  SERVER_POSTGRES_URL: 'postgresql://user:pass@localhost:5432/test_db',
  SERVER_GOOGLE_CLIENT_ID: 'google-client-id',
  SERVER_GOOGLE_CLIENT_SECRET: 'google-client-secret',
  SERVER_RESEND_EMAIL: 'noreply@clinic.example',
  SERVER_RESEND_API_KEY: 're_test_key',
  PUBLIC_WEB_URL: 'https://clinic.example.com',
  ...overrides,
});

const createCorsTestApp = (params: {
  publicWebUrl: string;
  publicPatientPortalUrl?: string | null;
}) => {
  const { authOrigins, trpcOrigins } = resolveCorsOrigins(params);

  return new Hono()
    .use('/api/auth/*', createAuthCors(authOrigins))
    .all('/api/auth/*', (c) => c.json({ scope: 'auth' }))
    .use('/trpc/*', createTrpcCors(trpcOrigins))
    .all('/trpc/*', (c) => c.json({ scope: 'trpc' }));
};

describe('server env PUBLIC_PATIENT_PORTAL_URL resolution', () => {
  it('defaults to localhost:8086 when PUBLIC_WEB_URL is localhost:8085 and portal URL is omitted', () => {
    const parsed = parseServerEnv(
      createBaseServerEnv({
        PUBLIC_WEB_URL: 'http://localhost:8085',
      }),
    );

    expect(parsed.PUBLIC_PATIENT_PORTAL_URL).toBe('http://localhost:8086');
  });

  it('normalizes explicit PUBLIC_PATIENT_PORTAL_URL to origin', () => {
    const parsed = parseServerEnv(
      createBaseServerEnv({
        PUBLIC_WEB_URL: 'https://clinic.example.com/',
        PUBLIC_PATIENT_PORTAL_URL: 'https://portal.example.com/portal?ref=1',
      }),
    );

    expect(parsed.PUBLIC_PATIENT_PORTAL_URL).toBe('https://portal.example.com');
  });

  it('falls back to PUBLIC_WEB_URL origin for non-localhost:8085 web URLs when unset or blank', () => {
    const parsed = parseServerEnv(
      createBaseServerEnv({
        PUBLIC_WEB_URL: 'https://clinic.example.com/app',
        PUBLIC_PATIENT_PORTAL_URL: '  ',
      }),
    );

    expect(parsed.PUBLIC_PATIENT_PORTAL_URL).toBe('https://clinic.example.com');
  });

  it('rejects invalid PUBLIC_PATIENT_PORTAL_URL values', () => {
    expect(() =>
      parseServerEnv(
        createBaseServerEnv({
          PUBLIC_PATIENT_PORTAL_URL: 'not-a-valid-url',
        }),
      ),
    ).toThrow();
    expect(() =>
      parseServerEnv(
        createBaseServerEnv({
          PUBLIC_PATIENT_PORTAL_URL: 'javascript:alert(1)',
        }),
      ),
    ).toThrow();
  });
});

describe('server CORS allowlists for clinic and patient portal', () => {
  it('allows exact clinic and portal origins on credentialed tRPC while keeping Better Auth clinic-only in local dev', async () => {
    const { authOrigins, trpcOrigins } = resolveCorsOrigins({
      publicWebUrl: 'http://localhost:8085',
    });

    expect(authOrigins).toEqual(['http://localhost:8085']);
    expect(trpcOrigins).toEqual([
      'http://localhost:8085',
      'http://localhost:8086',
    ]);

    const app = createCorsTestApp({
      publicWebUrl: 'http://localhost:8085',
    });

    const clinicTrpcRes = await app.request('/trpc/portal.workspace', {
      method: 'GET',
      headers: { Origin: 'http://localhost:8085' },
    });

    expect(clinicTrpcRes.headers.get('Access-Control-Allow-Origin')).toBe(
      'http://localhost:8085',
    );
    expect(clinicTrpcRes.headers.get('Access-Control-Allow-Credentials')).toBe(
      'true',
    );

    const portalTrpcRes = await app.request('/trpc/portal.workspace', {
      method: 'POST',
      headers: { Origin: 'http://localhost:8086' },
    });

    expect(portalTrpcRes.headers.get('Access-Control-Allow-Origin')).toBe(
      'http://localhost:8086',
    );
    expect(portalTrpcRes.headers.get('Access-Control-Allow-Credentials')).toBe(
      'true',
    );

    const portalPreflightRes = await app.request('/trpc/portal.verify', {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:8086',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type',
      },
    });

    expect(portalPreflightRes.status).toBe(204);
    expect(portalPreflightRes.headers.get('Access-Control-Allow-Origin')).toBe(
      'http://localhost:8086',
    );
    expect(
      portalPreflightRes.headers.get('Access-Control-Allow-Credentials'),
    ).toBe('true');

    const untrustedOrigins = [
      'https://evil.example',
      'http://localhost:8086.evil.example',
      'http://localhost:8087',
      'https://localhost:8086',
    ];

    for (const origin of untrustedOrigins) {
      const blockedRes = await app.request('/trpc/portal.workspace', {
        method: 'GET',
        headers: { Origin: origin },
      });

      expect(blockedRes.headers.get('Access-Control-Allow-Origin')).toBeNull();
    }

    const clinicAuthRes = await app.request('/api/auth/get-session', {
      method: 'GET',
      headers: { Origin: 'http://localhost:8085' },
    });

    expect(clinicAuthRes.headers.get('Access-Control-Allow-Origin')).toBe(
      'http://localhost:8085',
    );
    expect(clinicAuthRes.headers.get('Access-Control-Allow-Credentials')).toBe(
      'true',
    );

    const portalAuthRes = await app.request('/api/auth/get-session', {
      method: 'GET',
      headers: { Origin: 'http://localhost:8086' },
    });

    expect(portalAuthRes.headers.get('Access-Control-Allow-Origin')).toBeNull();

    const portalAuthPreflightRes = await app.request(
      '/api/auth/sign-in/email',
      {
        method: 'OPTIONS',
        headers: {
          Origin: 'http://localhost:8086',
          'Access-Control-Request-Method': 'POST',
        },
      },
    );

    expect(
      portalAuthPreflightRes.headers.get('Access-Control-Allow-Origin'),
    ).toBeNull();
  });

  it('uses explicit production portal origin on tRPC only and deduplicates fallback origins when unset', async () => {
    const separateApp = createCorsTestApp({
      publicWebUrl: 'https://clinic.example.com',
      publicPatientPortalUrl: 'https://portal.example.com/portal',
    });

    const portalTrpcRes = await separateApp.request('/trpc/portal.workspace', {
      method: 'GET',
      headers: { Origin: 'https://portal.example.com' },
    });

    expect(portalTrpcRes.headers.get('Access-Control-Allow-Origin')).toBe(
      'https://portal.example.com',
    );

    const localPortalBlocked = await separateApp.request(
      '/trpc/portal.workspace',
      {
        method: 'GET',
        headers: { Origin: 'http://localhost:8086' },
      },
    );

    expect(
      localPortalBlocked.headers.get('Access-Control-Allow-Origin'),
    ).toBeNull();

    const portalAuthBlocked = await separateApp.request(
      '/api/auth/get-session',
      {
        method: 'GET',
        headers: { Origin: 'https://portal.example.com' },
      },
    );

    expect(
      portalAuthBlocked.headers.get('Access-Control-Allow-Origin'),
    ).toBeNull();

    const fallbackOrigins = resolveCorsOrigins({
      publicWebUrl: 'https://clinic.example.com',
    });

    expect(fallbackOrigins.authOrigins).toEqual(['https://clinic.example.com']);
    expect(fallbackOrigins.trpcOrigins).toEqual(['https://clinic.example.com']);

    const fallbackApp = createCorsTestApp({
      publicWebUrl: 'https://clinic.example.com',
    });

    const fallbackLocalBlocked = await fallbackApp.request(
      '/trpc/portal.workspace',
      {
        method: 'GET',
        headers: { Origin: 'http://localhost:8086' },
      },
    );

    expect(
      fallbackLocalBlocked.headers.get('Access-Control-Allow-Origin'),
    ).toBeNull();
  });
});
