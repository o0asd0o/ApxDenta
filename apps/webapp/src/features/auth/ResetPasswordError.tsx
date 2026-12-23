import { Button, Card, CardContent } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { ApxDentaLogo } from '@/components/ApxDentaLogo';
import { StatusIllustration } from '@/components/StatusIllustration';

const ResetPasswordError: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-dvh px-4 bg-white xs:bg-card">
      <div className="flex items-center justify-center mb-6">
        <ApxDentaLogo
          iconClassName="size-9 xs:size-11"
          textClassName="text-2xl xs:text-[26px]"
        />
      </div>
      <Card className="max-w-sm w-full bg-white border-none shadow-none xs:border xs:shadow-sm">
        <CardContent className="pt-8 pb-6 text-center">
          <StatusIllustration
            variant="error"
            label="Invalid reset link"
            className="mb-5 size-24"
          />
          <h1 className="text-xl font-bold tracking-tight text-slate-900 mb-2">
            Invalid reset link
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            This link is invalid or has expired. Request a new one to continue.
          </p>
          <div className="flex flex-col gap-3">
            <Link to="/forgot-password">
              <Button className="w-full h-10">Request New Reset Link</Button>
            </Link>
            <Link
              to="/login"
              className="text-sm text-primary font-medium hover:underline"
            >
              Back to Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { ResetPasswordError };

export default ResetPasswordError;
