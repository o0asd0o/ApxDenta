import {
  buildPublicWebUrl,
  getPublicWebBaseUrl,
  getSubject,
  renderEmail,
} from '@repo/email';
import { describe, expect, it } from 'vitest';

import {
  type MailerConfig,
  createEmailSender,
  renderMailerEmail,
} from '@/server/common/lib/mailer';

describe('email public URL rendering', () => {
  it('normalizes base URLs and encodes query parameters safely', () => {
    expect(getPublicWebBaseUrl('https://app.apxdenta.test/')).toBe(
      'https://app.apxdenta.test',
    );
    expect(
      buildPublicWebUrl('https://app.apxdenta.test/clinic/', '/register', [
        ['staffId', 'staff 1&admin=true'],
        ['invitationId', 'inv/2+3=4?x#y'],
      ]),
    ).toBe(
      'https://app.apxdenta.test/clinic/register?staffId=staff%201%26admin%3Dtrue&invitationId=inv%2F2%2B3%3D4%3Fx%23y',
    );
    expect(
      buildPublicWebUrl('https://app.apxdenta.test', '/register', [
        ['staffId', 'staff-1'],
        ['invitationId', undefined],
      ]),
    ).toBe('https://app.apxdenta.test/register?staffId=staff-1');
  });

  it('renders staff-account-confirmation with publicWebUrl and encoded params', () => {
    const html = renderEmail('staff-account-confirmation', {
      firstName: 'Rafael',
      name: 'Dr. Rafael Santos',
      staffId: 'staff+1&role=owner',
      invitationId: 'inv/42?next=1',
      createdDate: '2026-12-26T00:00:00.000Z',
      organization: { name: 'Smile Studio', logo: null },
      inviter: 'Clinic Owner',
      publicWebUrl: 'https://clinic.example.com/',
    });

    expect(html).toContain(
      'href="https://clinic.example.com/register?staffId=staff%2B1%26role%3Downer&invitationId=inv%2F42%3Fnext%3D1"',
    );
    expect(html).toContain('href="https://clinic.example.com"');
    expect(html).not.toContain('trackd-ph.cc');
    expect(html).not.toContain('src="null"');
  });

  it('renders email-verification with publicWebUrl and encoded token', () => {
    const html = renderEmail('email-verification', {
      firstName: 'Ana',
      email: 'ana@clinic.example',
      token: 'tok+1/2=3&x=y',
      publicWebUrl: 'https://clinic.example.com/',
    });

    expect(html).toContain(
      'href="https://clinic.example.com/verify-email?token=tok%2B1%2F2%3D3%26x%3Dy"',
    );
    expect(html).not.toContain('trackd-ph.cc');
  });

  it('renders forgot-password with publicWebUrl and encoded token', () => {
    const html = renderEmail('forgot-password', {
      firstName: 'Ana',
      name: 'Ana Cruz',
      email: 'ana@clinic.example',
      token: 'reset+token/1=2',
      publicWebUrl: 'https://clinic.example.com/',
    });

    expect(html).toContain(
      'href="https://clinic.example.com/reset-password?token=reset%2Btoken%2F1%3D2"',
    );
    expect(html).toContain('href="https://clinic.example.com"');
    expect(html).not.toContain('trackd-ph.cc');
  });

  it('renders organization-invitation with publicWebUrl and encoded token', () => {
    const html = renderEmail('organization-invitation', {
      firstName: 'Mika',
      inviterName: 'Dr. Santos',
      organizationName: 'Smile Studio',
      email: 'mika@clinic.example',
      token: 'invite token+1/2',
      role: 'doctor',
      publicWebUrl: 'https://clinic.example.com/',
    });

    expect(getSubject('organization-invitation')).toBe(
      'Organization Invitation | ApxDenta',
    );
    expect(html).toContain(
      'href="https://clinic.example.com/accept-invitation?token=invite%20token%2B1%2F2"',
    );
    expect(html).toContain('href="https://clinic.example.com"');
    expect(html).not.toContain('trackd-ph.cc');
  });
});

describe('mailer publicWebUrl injection', () => {
  it('injects configured PUBLIC_WEB_URL while keeping caller API stable', async () => {
    const sentMessages: Array<{
      from: string;
      to: string | string[];
      subject: string;
      html: string;
    }> = [];

    const fakeTransporter = {
      emails: {
        send: async (payload: {
          from: string;
          to: string | string[];
          subject: string;
          html: string;
        }) => {
          sentMessages.push(payload);

          return { data: { id: 'msg-1' }, error: null };
        },
      },
    } as MailerConfig['transporter'];

    const sendEmail = createEmailSender(async () => ({
      resendEmail: 'noreply@clinic.example',
      publicWebUrl: 'https://portal.clinic.example/',
      transporter: fakeTransporter,
    }));

    await sendEmail({
      template: 'staff-account-confirmation',
      to: 'doctor@clinic.example',
      data: {
        firstName: 'Rafael',
        name: 'Dr. Rafael',
        staffId: 'staff/1&a=b',
        createdDate: '2026-12-26T00:00:00.000Z',
        invitationId: 'inv+2',
        organization: {
          name: 'Smile Studio',
          logo: 'https://cdn.example/l.png',
        },
        inviter: 'Owner',
      },
    });

    expect(sentMessages).toHaveLength(1);
    expect(sentMessages[0]?.subject).toBe('Account Confirmation | ApxDenta');
    expect(sentMessages[0]?.html).toContain(
      'href="https://portal.clinic.example/register?staffId=staff%2F1%26a%3Db&invitationId=inv%2B2"',
    );
    expect(sentMessages[0]?.html).not.toContain('trackd-ph.cc');
  });

  it('respects explicit publicWebUrl override in renderMailerEmail', () => {
    const html = renderMailerEmail(
      'email-verification',
      {
        firstName: 'Ana',
        email: 'ana@clinic.example',
        token: 'abc+123',
        publicWebUrl: 'https://override.example.com',
      },
      'https://default.example.com',
    );

    expect(html).toContain(
      'href="https://override.example.com/verify-email?token=abc%2B123"',
    );
    expect(html).not.toContain('default.example.com');
  });
});
