import { Button } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type React from 'react';
import { useEffect } from 'react';

import { ApxDentaIcon } from '@/components/ApxDentaIcon';
import { ApxDentaLogo } from '@/components/ApxDentaLogo';
import { StatusIllustration } from '@/components/StatusIllustration';
import { Route } from '@/routes/(auth)/verify-email';

import VerifyEmailError from './VerifyEmailError';

export const VerifyEmailPage: React.FC = () => {
  const result = Route.useLoaderData();

  const navigate = Route.useNavigate();

  useEffect(() => {
    if (!result.verified) {
      return;
    }

    const timer = setTimeout(() => navigate({ to: '/login' }), 3000);

    return () => clearTimeout(timer);
  }, [navigate, result.verified]);

  if (result.verified) {
    return (
      <div className="flex min-h-dvh bg-gray-50">
        <div className="hidden lg:flex lg:w-1/2 bg-[url('/images/svg/blurry-gradient-4.svg')] bg-cover relative overflow-hidden">
          <div className="absolute top-8 left-8">
            <ApxDentaIcon className="size-8" variant="inverted" />
          </div>
          <div className="flex flex-col justify-center px-16 text-white">
            <h2 className="text-sm font-normal mb-4 opacity-90">
              Welcome aboard!
            </h2>
            <h1 className="text-4xl font-semibold leading-tight">
              Your email is
              <br />
              verified and ready
              <br />
              to go
            </h1>
          </div>
        </div>

        <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 lg:px-16 py-8 overflow-y-auto">
          <div className="max-w-sm w-full mx-auto text-center">
            <div className="flex items-center justify-center mb-8 lg:hidden">
              <ApxDentaLogo iconClassName="size-9" textClassName="text-2xl" />
            </div>

            <StatusIllustration
              variant="success"
              label="Email verified"
              className="mb-6 size-28"
            />

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
              Email verified
            </h1>
            <p className="text-sm text-slate-600 mb-8">
              Your account is ready to sign in. Redirecting shortly…
            </p>

            <Link to="/login">
              <Button className="w-full h-11 font-medium">
                Continue to Login
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <VerifyEmailError reason={result.reason} />;
};

export { default as VeifyEmailPending } from './VeifyEmailPending';

export { default as VerifyEmailError } from './VerifyEmailError';

export default VerifyEmailPage;
