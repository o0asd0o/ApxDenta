import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components';
import type React from 'react';

import { ApxDentaLogo } from '@/components/ApxDentaLogo';

const VeifyEmailPending: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-dvh py-8 overflow-y-auto bg-white xs:bg-card">
      <div className="flex items-center justify-center mb-6">
        <ApxDentaLogo
          iconClassName="size-9 xs:size-11"
          textClassName="text-2xl xs:text-[26px]"
        />
      </div>
      <Card className="max-w-md w-full bg-white border-none shadow-none xs:border xs:shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">
            Verifying Email...
          </CardTitle>
          <CardDescription className="text-xs md:text-sm">
            Please wait while we verify your email address
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-blue-600 animate-spin"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-label="Loading icon"
                >
                  <title>Loading</title>
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    strokeWidth="4"
                    strokeDasharray="32"
                  />
                </svg>
              </div>
              <p className="text-sm text-gray-600">
                We are verifying your email. This should only take a moment.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { VeifyEmailPending };

export default VeifyEmailPending;
