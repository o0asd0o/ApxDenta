import {
  type EmailTemplate,
  type EmailTemplateProps,
  getSubject,
  renderEmail,
} from '@repo/email';

import { env } from '@/env';
import { createResend } from '@/lib';
import * as errors from '@/server/common/errors';

const transporter = createResend({ apiKey: env.SERVER_RESEND_API_KEY });

type EmailSender = <T extends EmailTemplate>(email: {
  template: T;
  to: string | string[];
  data: EmailTemplateProps<T>;
}) => Promise<void>;

const createEmailSender = (): EmailSender => {
  return async (email) => {
    try {
      await transporter.emails.send({
        from: `ApxDenta Admin <${env.SERVER_RESEND_EMAIL}>`,
        to: email.to,
        subject: getSubject(email.template),
        html: renderEmail(email.template, email.data),
      });
    } catch (error) {
      console.log({ error: JSON.stringify(error, undefined, 2) });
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
  const options = {
    idempotencyKey: email.idempotencyKey,
    signal: AbortSignal.timeout(15000),
  };

  const { data, error } = await transporter.emails.send(
    {
      from: `ApxDenta Admin <${env.SERVER_RESEND_EMAIL}>`,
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

const mailer = { sendEmail, sendPdf };

export default mailer;
