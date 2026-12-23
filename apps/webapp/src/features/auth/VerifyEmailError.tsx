import { Button, Card, CardContent } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { ApxDentaLogo } from '@/components/ApxDentaLogo';
import { StatusIllustration } from '@/components/StatusIllustration';

const VerifyEmailError: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-4 py-8 overflow-y-auto bg-white xs:bg-card">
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
            label="Invalid verification link"
            className="mb-5 size-24"
          />
          <h1 className="text-xl font-bold tracking-tight text-slate-900 mb-2">
            Invalid verification link
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            This link is invalid or has expired.
          </p>
          <Link to="/login">
            <Button className="w-full h-10">Back to Login</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};

export { VerifyEmailError };

export default VerifyEmailError;
