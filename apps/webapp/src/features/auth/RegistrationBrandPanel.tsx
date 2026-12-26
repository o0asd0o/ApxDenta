import type React from 'react';

type Props = {
  organizationName?: string;
  isInviteFlow: boolean;
};

const RegistrationBrandPanel: React.FC<Props> = ({
  organizationName,
  isInviteFlow,
}) => {
  return (
    <div className="hidden lg:flex lg:w-1/2 bg-[url('/images/svg/blurry-gradient-2.svg')] bg-cover relative overflow-hidden">
      <div className="flex flex-col justify-center px-16 text-white">
        {isInviteFlow ? (
          <>
            <h2 className="text-sm font-normal mb-4 opacity-90">
              Staff invitation
            </h2>
            <h1 className="text-4xl font-semibold leading-tight">
              {organizationName
                ? `You've been invited to join ${organizationName}`
                : 'Join your clinic team on ApxDenta'}
            </h1>
          </>
        ) : (
          <>
            <h2 className="text-sm font-normal mb-4 opacity-90">
              Join thousands of clinics
            </h2>
            <h1 className="text-4xl font-semibold leading-tight">
              Transform your dental
              <br />
              clinic with modern
              <br />
              technology
            </h1>
          </>
        )}
      </div>
    </div>
  );
};

export default RegistrationBrandPanel;
