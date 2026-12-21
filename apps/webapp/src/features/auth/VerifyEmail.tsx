import { Button, Card, CardContent } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type React from 'react';
import { useEffect } from 'react';

import { Route } from '@/routes/(auth)/verify-email';

import VerifyEmailError from './VerifyEmailError';

export const VerifyEmailPage: React.FC = () => {
  const isVerified = Route.useLoaderData();

  const navigate = Route.useNavigate();

  useEffect(() => {
    setTimeout(() => navigate({ to: '/login' }), 3000);
  }, [navigate]);

  if (isVerified) {
    return (
      <div className="flex min-h-dvh bg-gray-50">
        <div className="hidden lg:flex lg:w-1/2 bg-[url('/images/svg/blurry-gradient-4.svg')] bg-cover relative overflow-hidden">
          <div className="absolute top-8 left-8">
            <img
              className="w-7 h-7 brightness-0 invert"
              src="/images/apxdenta-logo.png"
              alt="ApxDenta Logo"
            />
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
          <div className="max-w-md w-full mx-auto">
            <div className="flex items-center justify-center mb-8 lg:hidden gap-2">
              <img
                className="w-[40px]"
                src="/images/apxdenta-logo.png"
                alt="ApxDenta Logo"
              />
              <img
                className="w-[140px]"
                src="/images/apx-denta-string-only.png"
                alt="ApxDenta Logo Text"
              />
            </div>

            <div className="hidden lg:block mb-8">
              <img
                className="w-8 h-8"
                src="/images/apxdenta-logo.png"
                alt="ApxDenta Logo"
              />
            </div>

            <div className="mb-8">
              <h1 className="text-2xl font-semibold text-green-600 mb-2">
                Email Verified
              </h1>
              <p className="text-gray-600 text-sm">
                Your email has been successfully verified. You can now sign in
                to your dental clinic management account.
              </p>
            </div>

            <Card className="border-0 shadow-none p-0 bg-[--card]">
              <CardContent className="p-0">
                <div className="space-y-6">
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                      <svg
                        className="w-8 h-8 text-green-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-label="Success checkmark"
                      >
                        <title>Email verified successfully</title>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-600">
                      Your email has been verified. You can now sign in to your
                      account.
                    </p>
                    <p className="text-xs text-gray-500">
                      You will be automatically redirected to the login page in
                      a few seconds.
                    </p>
                  </div>
                  <Link to="/login">
                    <Button className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg">
                      Continue to Login
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return <VerifyEmailError />;
};

export { default as VeifyEmailPending } from './VeifyEmailPending';

export { default as VerifyEmailError } from './VerifyEmailError';

export default VerifyEmailPage;
