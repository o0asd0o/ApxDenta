import { Button, Card, CardContent } from '@repo/ui/components';
import { Link, useRouter } from '@tanstack/react-router';
import type React from 'react';

import { ApxDentaLogo } from '@/components/ApxDentaLogo';
import { StatusIllustration } from '@/components/StatusIllustration';

import type { VerifyEmailFailureReason } from './__verify-email-helpers';

const VERIFY_EMAIL_ERROR_COPY: Record<
  VerifyEmailFailureReason,
  { title: string; description: string }
> = {
  invalid: {
    title: 'Invalid verification link',
    description: 'This link is invalid or has expired.',
  },
  expired: {
    title: 'Verification link expired',
    description:
      'This verification link has expired. Sign in or request a new verification email.',
  },
  temporary: {
    title: 'Unable to verify email',
    description:
      'We could not reach the server to verify your email right now. Please try again in a moment.',
  },
};

type Props = {
  reason?: VerifyEmailFailureReason;
  error?: unknown;
  reset?: () => void;
};

const VerifyEmailError: React.FC<Props> = ({ reason, error, reset }) => {
  const router = useRouter();

  const effectiveReason: VerifyEmailFailureReason =
    reason ?? (error ? 'temporary' : 'invalid');

  const copy = VERIFY_EMAIL_ERROR_COPY[effectiveReason];

  const handleRetry = () => {
    reset?.();
    void router.invalidate();
  };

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
            label={copy.title}
            className="mb-5 size-24"
          />
          <h1 className="text-xl font-bold tracking-tight text-slate-900 mb-2">
            {copy.title}
          </h1>
          <p className="text-sm text-slate-600 mb-6">{copy.description}</p>
          <div className="flex flex-col gap-2">
            {effectiveReason === 'temporary' && (
              <Button
                type="button"
                className="w-full h-10"
                onClick={handleRetry}
              >
                Try again
              </Button>
            )}
            <Link to="/login">
              <Button
                variant={
                  effectiveReason === 'temporary' ? 'outline' : 'primary'
                }
                className="w-full h-10"
              >
                Back to Login
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { VerifyEmailError };

export default VerifyEmailError;
