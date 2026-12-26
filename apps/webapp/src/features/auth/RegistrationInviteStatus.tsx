import { Button } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { StatusIllustration } from '@/components/StatusIllustration';

import type { InviteErrorState } from './__registration-invite-helpers';

type StatusCopy = {
  variant: 'success' | 'error';
  title: string;
  description: string;
  actionLabel: string;
};

const INVITE_STATUS_COPY: Record<InviteErrorState, StatusCopy> = {
  invalid: {
    variant: 'error',
    title: 'Invalid invitation link',
    description:
      'This invitation link is invalid or no longer active. Ask your clinic administrator for a new invitation.',
    actionLabel: 'Back to Login',
  },
  expired: {
    variant: 'error',
    title: 'Invitation expired',
    description:
      'This invitation link has expired. Ask your clinic administrator to resend your staff invitation.',
    actionLabel: 'Back to Login',
  },
  accepted: {
    variant: 'success',
    title: 'Invitation already accepted',
    description:
      'This staff invitation has already been used to create an account. Sign in to access your clinic workspace.',
    actionLabel: 'Continue to Login',
  },
};

type Props = {
  state: InviteErrorState;
};

const RegistrationInviteStatus: React.FC<Props> = ({ state }) => {
  const copy = INVITE_STATUS_COPY[state];

  return (
    <div className="max-w-sm w-full mx-auto text-center">
      <StatusIllustration
        variant={copy.variant}
        label={copy.title}
        className="mb-6 size-28"
      />
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
        {copy.title}
      </h1>
      <p className="text-sm text-slate-600 mb-8">{copy.description}</p>
      <Link to="/login">
        <Button className="w-full h-11 font-medium">{copy.actionLabel}</Button>
      </Link>
    </div>
  );
};

export default RegistrationInviteStatus;
