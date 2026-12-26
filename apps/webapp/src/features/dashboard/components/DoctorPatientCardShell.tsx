import type { ReservationStatus } from '@repo/domain/db';
import { Avatar, AvatarFallback, AvatarImage } from '@repo/ui/components';
import React from 'react';

import { ReservationStatusPill } from '@/features/reservations/components/reservationVisuals';
import { getInitials } from '@/lib/utils';

type Props = {
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  treatmentName: string;
  status: ReservationStatus;
  meta?: React.ReactNode;
  badges?: React.ReactNode;
  action?: React.ReactNode;
};

const DoctorPatientCardShell: React.FC<Props> = ({
  firstName,
  lastName,
  avatarUrl,
  treatmentName,
  status,
  meta,
  badges,
  action,
}) => {
  const fullName = `${firstName} ${lastName}`.trim();

  const resolvedAvatarUrl = avatarUrl
    ? `${import.meta.env.VITE_PUBLIC_CDN_URL ?? ''}${avatarUrl}`
    : undefined;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3 transition-colors hover:border-gray-300 hover:bg-gray-50/70">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Avatar className="size-10 shrink-0">
            <AvatarImage src={resolvedAvatarUrl} alt={fullName} />
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {getInitials(firstName, lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="truncate text-sm font-semibold text-gray-900">
              {fullName}
            </p>
            <p className="truncate text-xs text-gray-600">{treatmentName}</p>
            {meta && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-gray-500">
                {meta}
              </div>
            )}
          </div>
        </div>
        <ReservationStatusPill status={status} className="shrink-0" />
      </div>

      {(badges || action) && (
        <div className="mt-3 flex flex-col gap-2 border-t border-gray-100 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
          {badges ? (
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              {badges}
            </div>
          ) : (
            <span />
          )}
          {action && <div className="flex shrink-0 items-center">{action}</div>}
        </div>
      )}
    </div>
  );
};

export default DoctorPatientCardShell;
