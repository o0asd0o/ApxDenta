import {
  type EmailTemplate,
  type EmailTemplateProps,
  getSubject,
  renderEmail,
} from '@repo/email';

import { buildPatientPortalUrl, createResend } from '@/lib';
import * as errors from '@/server/common/errors';

type MailerConfig = {
  resendEmail: string;
  publicWebUrl: string;
  publicPatientPortalUrl?: string;
  transporter: ReturnType<typeof createResend>;
};

let cachedTransporter: ReturnType<typeof createResend> | null = null;

const getMailerConfig = async (): Promise<MailerConfig> => {
  const { env } = await import('@/env');

  if (!cachedTransporter) {
    cachedTransporter = createResend({ apiKey: env.SERVER_RESEND_API_KEY });
  }

  return {
    resendEmail: env.SERVER_RESEND_EMAIL,
    publicWebUrl: env.PUBLIC_WEB_URL,
    publicPatientPortalUrl: env.PUBLIC_PATIENT_PORTAL_URL,
    transporter: cachedTransporter,
  };
};

type EmailSenderData<T extends EmailTemplate> = Omit<
  EmailTemplateProps<T>,
  'publicWebUrl'
> & {
  publicWebUrl?: string;
};

type EmailSender = <T extends EmailTemplate>(email: {
  template: T;
  to: string | string[];
  data: EmailSenderData<T>;
}) => Promise<void>;

const renderMailerEmail = <T extends EmailTemplate>(
  template: T,
  data: EmailSenderData<T>,
  defaultPublicWebUrl: string,
): string => {
  const templateProps = {
    ...data,
    publicWebUrl: data.publicWebUrl ?? defaultPublicWebUrl,
  } as EmailTemplateProps<T>;

  return renderEmail(template, templateProps);
};

const createEmailSender = (
  resolveConfig: () => Promise<MailerConfig> = getMailerConfig,
): EmailSender => {
  return async (email) => {
    try {
      const { resendEmail, publicWebUrl, transporter } = await resolveConfig();

      const result = await transporter.emails.send({
        from: `ApxDenta Admin <${resendEmail}>`,
        to: email.to,
        subject: getSubject(email.template),
        html: renderMailerEmail(email.template, email.data, publicWebUrl),
      });

      if (result.error || !result.data?.id) throw errors.serverError();
    } catch {
      throw errors.serverError();
    }
  };
};

const sendEmail = createEmailSender();

const sendPdf = async (email: {
  to: string;
  subject: string;
  text: string;
  filename: string;
  content: string;
  idempotencyKey: string;
}) => {
  const { resendEmail, transporter } = await getMailerConfig();

  const options = {
    idempotencyKey: email.idempotencyKey,
    signal: AbortSignal.timeout(15000),
  };

  const { data, error } = await transporter.emails.send(
    {
      from: `ApxDenta Admin <${resendEmail}>`,
      to: email.to,
      subject: email.subject,
      text: email.text,
      attachments: [
        {
          filename: email.filename,
          content: email.content,
          contentType: 'application/pdf',
        },
      ],
    },
    options,
  );

  if (error || !data?.id) {
    throw errors.serverError(
      'Unable to confirm the email was sent. Please try again.',
    );
  }
};

const createPortalEmailSender = (
  resolveConfig: () => Promise<MailerConfig> = getMailerConfig,
) => {
  return async (to: string, code?: string) => {
    const { resendEmail, publicWebUrl, publicPatientPortalUrl, transporter } =
      await resolveConfig();

    const url = buildPatientPortalUrl(publicWebUrl, publicPatientPortalUrl);

    const result = await transporter.emails.send({
      from: `ApxDenta <${resendEmail}>`,
      to,
      subject: code
        ? 'Your ApxDenta sign-in code'
        : 'Your patient portal invitation',
      text: code
        ? `Your sign-in code is ${code}. It expires in 10 minutes. Never share this code. If you did not request it, ignore this email.`
        : `Your dental clinic has invited you to ApxDenta. Visit ${url} and request a sign-in code using this email address.`,
    });

    if (result.error || !result.data?.id)
      throw errors.serverError('Could not send email. Please try again.');
  };
};

const sendPortalEmail = createPortalEmailSender();

const mailer = { sendEmail, sendPdf, sendPortalEmail };

export { createEmailSender, createPortalEmailSender, renderMailerEmail };

export type { EmailSender, EmailSenderData, MailerConfig };

export default mailer;
