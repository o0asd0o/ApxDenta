import {
  type EmailTemplate,
  type EmailTemplateProps,
  type TemplateMap,
  renderEmail,
  templateMap,
} from './render-email';
import { buildPublicWebUrl, getPublicWebBaseUrl } from './url';

const getSubject = (template: keyof TemplateMap): string => {
  const subjectMap = {
    'staff-account-confirmation': 'Account Confirmation | ApxDenta',
    'forgot-password': 'Password Reset | ApxDenta',
    'email-verification': 'Email Verification | ApxDenta',
    'organization-invitation': 'Organization Invitation | ApxDenta',
  } as const;

  return subjectMap[template];
};

export {
  buildPublicWebUrl,
  getPublicWebBaseUrl,
  getSubject,
  renderEmail,
  templateMap,
};

export type { EmailTemplate, EmailTemplateProps };
