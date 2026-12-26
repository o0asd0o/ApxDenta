import {
  type StaffAccountConfirmationProps,
  staffAccountConfirmation,
} from './templates/staff/staff-account-confirmation';
import {
  type EmailVerificationProps,
  emailVerification,
} from './templates/users/email-verification';
import {
  type ForgotPasswordProps,
  forgotPassword,
} from './templates/users/forgot-password';
import {
  type OrganizationInvitationProps,
  organizationInvitation,
} from './templates/users/organization-invitation';

type TemplateMap = {
  'staff-account-confirmation': StaffAccountConfirmationProps;
  'forgot-password': ForgotPasswordProps;
  'email-verification': EmailVerificationProps;
  'organization-invitation': OrganizationInvitationProps;
};

type EmailTemplate = keyof TemplateMap;

type EmailTemplateProps<T extends EmailTemplate> = TemplateMap[T];

const templateMap = {
  'staff-account-confirmation': staffAccountConfirmation,
  'forgot-password': forgotPassword,
  'email-verification': emailVerification,
  'organization-invitation': organizationInvitation,
} as const;

const renderEmail = <T extends EmailTemplate>(
  template: T,
  props: EmailTemplateProps<T>,
  _plainText?: boolean,
): string => {
  const renderer = templateMap[template] as (
    data: EmailTemplateProps<T>,
  ) => string;

  return renderer(props);
};

type RenderEmail = typeof renderEmail;

export { renderEmail, templateMap };

export type { EmailTemplate, EmailTemplateProps, RenderEmail, TemplateMap };
