import templateShell from '../../template-shell';
import { buildPublicWebUrl, getPublicWebBaseUrl } from '../../url';

export interface StaffAccountConfirmationProps {
  firstName?: string;
  name?: string;
  staffId: string;
  createdDate?: Date | string;
  invitationId?: string;
  organization: { name: string; logo?: string | null };
  inviter: string;
  publicWebUrl: string;
}

export const staffAccountConfirmation = ({
  firstName,
  name,
  staffId,
  invitationId,
  createdDate,
  organization,
  inviter,
  publicWebUrl,
}: StaffAccountConfirmationProps) => {
  const baseUrl = getPublicWebBaseUrl(publicWebUrl);

  const registerUrl = buildPublicWebUrl(publicWebUrl, '/register', [
    ['staffId', staffId],
    ['invitationId', invitationId],
  ]);

  const recipientName = name || firstName || 'there';

  const organizationLogoCell = organization.logo
    ? `<td style="vertical-align:middle;padding-right:12px;">
               <img
                 src="${organization.logo}"
                 alt="${organization.name} logo"
                 style="width:40px;height:40px;object-fit:contain;border-radius:6px;display:block;"
               />
             </td>`
    : '';

  const formattedDate = new Date(createdDate || new Date()).toLocaleString(
    'en-US',
    {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    },
  );

  return templateShell(
    `
      <div style="padding:1.35rem;padding-bottom:0;">
        <img
          src="https://d1o0iervdpova7.cloudfront.net/apx-denta-string-only.png"
          alt="ApxDenta"
          style="width:auto;height:30px;display:block;"
        />
      </div>

      <!-- Main content -->
      <div style="padding:0.625rem 1.25rem;width:100%;box-sizing:border-box;">
        <p style="line-height:1.5;font-size:0.875rem;margin:0 0 1rem 0;">Hi ${recipientName},</p>
        <p style="line-height:1.5;font-size:0.875rem;margin:0 0 1rem 0;margin-top:20px">
         You are invited by <strong>${inviter}</strong> to join their organization
        </p>
        <table style="border-collapse:collapse;margin-top:12px;">
           <tr>
             ${organizationLogoCell}
             <td style="vertical-align:middle;">
               <div style="font-size:1rem;font-weight:600;color:#0f172a;">Invitation to join ${organization.name}</div>
             </td>
           </tr>
         </table>
        <p style="line-height:1.5;font-size:0.875rem;margin:0 0 1rem 0;">
          Please confirm your account registration by clicking the link below:
        </p>

        <a
          href="${registerUrl}"
          style="display:inline-block;width:calc(100% - 22px);background-color:#4258eb;border-radius:0.375rem;color:#fff;font-size:1rem;text-decoration:none;text-align:center;padding:0.75rem;margin:0.25rem 0 1em 0;box-sizing:border-box;"
        >
          Confirm your account
        </a>

        <p style="line-height:1.5;font-size:0.875rem;margin:0 0 1rem 0;">
          Remember to use a password that is both strong and unique to your
          ApxDenta account. To learn more about how to create a strong and
          unique password,
          <a href="${baseUrl}" style="color:#4258eb;text-decoration:underline;">
            click here.
          </a>
        </p>

        <p style="line-height:1.5;font-size:0.875rem;margin:0 0 1rem 0;">
          Still have questions? Please contact
          <a href="${baseUrl}" style="color:#4258eb;text-decoration:underline;">
            ApxDenta Support
          </a>
        </p>

        <p style="line-height:1.5;font-size:0.875rem;margin:0 0 1rem 0;padding-top:2.5rem;">
          Thanks,<br />
          ApxDenta Support Team
        </p>
      </div>
    `,
    `You have been created an account for ApxDenta last ${formattedDate}`,
  );
};
