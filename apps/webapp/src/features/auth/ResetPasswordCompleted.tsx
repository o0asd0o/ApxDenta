import { Button } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { ApxDentaIcon } from '@/components/ApxDentaIcon';
import { ApxDentaLogo } from '@/components/ApxDentaLogo';
import { StatusIllustration } from '@/components/StatusIllustration';

const ResetPasswordCompleted: React.FC = () => {
  return (
    <div className="flex min-h-dvh bg-gray-50">
      <div className="hidden lg:flex lg:w-1/2 bg-[url('/images/svg/blurry-gradient-3.svg')] bg-cover relative overflow-hidden">
        <div className="absolute top-8 left-8">
          <ApxDentaIcon className="size-8" variant="inverted" />
        </div>
        <div className="flex flex-col justify-center px-16 text-white">
          <h2 className="text-sm font-normal mb-4 opacity-90">All set!</h2>
          <h1 className="text-4xl font-semibold leading-tight">
            Your password has
            <br />
            been successfully
            <br />
            updated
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
            label="Password updated"
            className="mb-6 size-28"
          />

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
            Password updated
          </h1>
          <p className="text-sm text-slate-600 mb-8">
            You can now sign in with your new password. Redirecting shortly…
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
};

export default ResetPasswordCompleted;
