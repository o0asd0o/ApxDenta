import { describe, expect, it, vi } from 'vitest';

import { createAuth } from '@/auth/auth-server';
import { createDb } from '@/db/client';
import { parseDomainEnv } from '@/env-schema';
import {
  buildPatientPortalUrl,
  normalizeHttpOrigin,
  resolvePatientPortalOrigin,
} from '@/lib/portal-origin';
import { createApi } from '@/server';
import {
  type MailerConfig,
  createEmailSender,
  createPortalEmailSender,
} from '@/server/common/lib/mailer';
import { buildPortalSessionCookie } from '@/server/routes/portal/handlers/db-operations/commands/access.command';

const createBaseDomainEnv = (
  overrides: Partial<NodeJS.ProcessEnv> = {},
): NodeJS.ProcessEnv => ({
  SERVER_AUTH_SECRET: 'test-auth-secret',
  SERVER_POSTGRES_URL: 'postgresql://user:pass@localhost:5432/test_db',
  SERVER_GOOGLE_CLIENT_ID: 'google-client-id',
  SERVER_GOOGLE_CLIENT_SECRET: 'google-client-secret',
  SERVER_RESEND_EMAIL: 'noreply@clinic.example',
  SERVER_RESEND_API_KEY: 're_test_key',
  AWS_BUCKET_REGION: 'ap-southeast-1',
  AWS_BUCKET_NAME: 'test-bucket',
  AWS_ACCESS_KEY: 'aws-key',
  AWS_ACCESS_KEY_SECRET: 'aws-secret',
  PUBLIC_WEB_URL: 'https://clinic.example.com',
  ...overrides,
});

describe('patient portal origin resolution and domain env', () => {
  it('uses configured PUBLIC_PATIENT_PORTAL_URL origin for portal URLs', () => {
    expect(
      resolvePatientPortalOrigin(
        'https://clinic.example.com',
        'https://portal.example.com/custom/path?foo=1',
      ),
    ).toBe('https://portal.example.com');
    expect(
      buildPatientPortalUrl(
        'https://clinic.example.com',
        'https://portal.example.com/custom/',
      ),
    ).toBe('https://portal.example.com/portal');
    expect(
      resolvePatientPortalOrigin(
        'http://localhost:8085',
        'http://localhost:9000/',
      ),
    ).toBe('http://localhost:9000');
  });

  it('defaults to localhost:8086 when PUBLIC_WEB_URL is localhost:8085 and portal URL is unset or blank', () => {
    expect(resolvePatientPortalOrigin('http://localhost:8085')).toBe(
      'http://localhost:8086',
    );
    expect(resolvePatientPortalOrigin('http://localhost:8085/', '   ')).toBe(
      'http://localhost:8086',
    );
    expect(buildPatientPortalUrl('http://localhost:8085', '')).toBe(
      'http://localhost:8086/portal',
    );
  });

  it('falls back to PUBLIC_WEB_URL origin for non-localhost:8085 environments until configured', () => {
    expect(resolvePatientPortalOrigin('https://clinic.example.com')).toBe(
      'https://clinic.example.com',
    );
    expect(
      resolvePatientPortalOrigin('https://clinic.example.com/clinic/', ''),
    ).toBe('https://clinic.example.com');
    expect(buildPatientPortalUrl('https://clinic.example.com')).toBe(
      'https://clinic.example.com/portal',
    );
    expect(resolvePatientPortalOrigin('http://localhost:3000')).toBe(
      'http://localhost:3000',
    );
    expect(resolvePatientPortalOrigin('http://127.0.0.1:8085')).toBe(
      'http://127.0.0.1:8085',
    );
  });

  it('rejects non-http protocols and invalid URLs', () => {
    expect(() => normalizeHttpOrigin('javascript:alert(1)')).toThrow();
    expect(() =>
      resolvePatientPortalOrigin('https://clinic.example.com', 'not-a-url'),
    ).toThrow();
    expect(() =>
      parseDomainEnv(
        createBaseDomainEnv({
          PUBLIC_PATIENT_PORTAL_URL: 'ftp://portal.example.com',
        }),
      ),
    ).toThrow();
    expect(() =>
      parseDomainEnv(
        createBaseDomainEnv({
          PUBLIC_PATIENT_PORTAL_URL: 'not-a-url',
        }),
      ),
    ).toThrow();
  });

  it('parses optional PUBLIC_PATIENT_PORTAL_URL in domain env with local default and safe fallback', () => {
    const localDefault = parseDomainEnv(
      createBaseDomainEnv({
        PUBLIC_WEB_URL: 'http://localhost:8085',
      }),
    );

    expect(localDefault.PUBLIC_PATIENT_PORTAL_URL).toBe(
      'http://localhost:8086',
    );

    const productionFallback = parseDomainEnv(
      createBaseDomainEnv({
        PUBLIC_WEB_URL: 'https://clinic.example.com/app',
        PUBLIC_PATIENT_PORTAL_URL: '   ',
      }),
    );

    expect(productionFallback.PUBLIC_PATIENT_PORTAL_URL).toBe(
      'https://clinic.example.com',
    );

    const explicitPortal = parseDomainEnv(
      createBaseDomainEnv({
        PUBLIC_WEB_URL: 'https://clinic.example.com',
        PUBLIC_PATIENT_PORTAL_URL: 'https://portal.example.com/portal',
      }),
    );

    expect(explicitPortal.PUBLIC_PATIENT_PORTAL_URL).toBe(
      'https://portal.example.com',
    );
  });
});

describe('portal invitation email links and session cookie attributes', () => {
  const createFakeTransporter = () => {
    const sentMessages: Array<{
      from: string;
      to: string | string[];
      subject: string;
      text?: string;
      html?: string;
    }> = [];

    const transporter = {
      emails: {
        send: async (payload: {
          from: string;
          to: string | string[];
          subject: string;
          text?: string;
          html?: string;
        }) => {
          sentMessages.push(payload);

          return { data: { id: 'msg-1' }, error: null };
        },
      },
    } as MailerConfig['transporter'];

    return { sentMessages, transporter };
  };

  it('uses configured portal origin for /portal invitation emails while clinic emails stay on PUBLIC_WEB_URL', async () => {
    const { sentMessages, transporter } = createFakeTransporter();

    const config: MailerConfig = {
      resendEmail: 'noreply@clinic.example',
      publicWebUrl: 'https://clinic.example.com',
      publicPatientPortalUrl: 'https://portal.example.com/ignored-path',
      transporter,
    };

    const sendPortalEmail = createPortalEmailSender(async () => config);
    const sendEmail = createEmailSender(async () => config);

    await sendPortalEmail('patient@example.invalid');
    await sendEmail({
      template: 'email-verification',
      to: 'staff@example.invalid',
      data: {
        firstName: 'Ana',
        email: 'staff@example.invalid',
        token: 'tok123',
      },
    });

    expect(sentMessages).toHaveLength(2);
    expect(sentMessages[0]?.subject).toBe('Your patient portal invitation');
    expect(sentMessages[0]?.text).toContain(
      'https://portal.example.com/portal',
    );
    expect(sentMessages[0]?.text).not.toContain('https://clinic.example.com');
    expect(sentMessages[1]?.html).toContain(
      'https://clinic.example.com/verify-email?token=tok123',
    );
  });

  it('uses localhost:8086/portal in local dev and clinic origin fallback in production when portal URL is unset', async () => {
    const { sentMessages, transporter } = createFakeTransporter();

    const sendLocalInvite = createPortalEmailSender(async () => ({
      resendEmail: 'noreply@clinic.example',
      publicWebUrl: 'http://localhost:8085',
      transporter,
    }));

    const sendFallbackInvite = createPortalEmailSender(async () => ({
      resendEmail: 'noreply@clinic.example',
      publicWebUrl: 'https://clinic.example.com',
      transporter,
    }));

    await sendLocalInvite('local-patient@example.invalid');
    await sendFallbackInvite('prod-patient@example.invalid');
    await sendFallbackInvite('prod-patient@example.invalid', '12345678');

    expect(sentMessages[0]?.text).toContain('http://localhost:8086/portal');
    expect(sentMessages[1]?.text).toContain(
      'https://clinic.example.com/portal',
    );
    expect(sentMessages[2]?.subject).toBe('Your ApxDenta sign-in code');
    expect(sentMessages[2]?.text).toContain('12345678');
  });

  it('sets SameSite=Lax HttpOnly session cookies with scheme-matched Secure attribute', () => {
    const localCookie = buildPortalSessionCookie(
      'a'.repeat(64),
      'http://localhost:8086',
    );

    expect(localCookie).toBe(
      `apxdenta_portal=${'a'.repeat(64)}; Path=/trpc; HttpOnly; SameSite=Lax; Max-Age=3600`,
    );

    const httpsCookie = buildPortalSessionCookie(
      'b'.repeat(64),
      'https://portal.example.com',
    );

    expect(httpsCookie).toBe(
      `apxdenta_portal=${'b'.repeat(64)}; Path=/trpc; HttpOnly; SameSite=Lax; Max-Age=3600; Secure`,
    );

    const signOutCookie = buildPortalSessionCookie(
      '',
      'https://portal.example.com',
    );

    expect(signOutCookie).toBe(
      'apxdenta_portal=; Path=/trpc; HttpOnly; SameSite=Lax; Max-Age=0; Secure',
    );
  });

  it('keeps staff authentication exclusive to the clinic when both cookies are present', async () => {
    const db = createDb({
      databaseUrl: 'postgresql://user:pass@localhost:5432/unused',
    });

    try {
      const auth = createAuth({
        webUrl: 'https://clinic.example.com/login',
        authSecret: 'test-auth-secret-value-at-least-32-chars',
        googleCredentials: {
          clientId: 'client-id',
          clientSecret: 'client-secret',
        },
        db,
      });

      const patientPortalOrigin = 'https://portal.example.com';
      const api = createApi({ auth, db, patientPortalOrigin });

      const getSession = vi
        .spyOn(auth.api, 'getSession')
        .mockResolvedValue(null);

      const headers = new Headers({
        origin: patientPortalOrigin,
        cookie:
          'apxdenta_portal=' +
          'a'.repeat(64) +
          '; better-auth.session_token=staff',
      });

      const patient = await api.createTRPCContext({ headers });
      expect(patient.portalToken).toBe('a'.repeat(64));
      expect(patient.session).toBeNull();
      expect(getSession).not.toHaveBeenCalled();
      headers.set('origin', 'https://clinic.example.com');
      await api.createTRPCContext({ headers });
      expect(getSession).toHaveBeenCalledOnce();
      expect(auth.options.trustedOrigins).toEqual([
        'https://clinic.example.com',
      ]);
    } finally {
      await db.destroy();
    }
  });
});
