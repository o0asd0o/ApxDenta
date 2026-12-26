import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Skeleton,
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Calendar } from 'lucide-react';
import React from 'react';

import {
  buildReservationLinkSearch,
  formatVisitDateTime,
  getPendingDocMeta,
} from '../__helpers';
import type { DoctorPendingDocItem } from '../__types';
import DoctorPatientCardShell from './DoctorPatientCardShell';

const SKELETON_KEYS = ['doc-1', 'doc-2'];

type Props = {
  items?: DoctorPendingDocItem[];
  totalCount?: number;
  isLoading: boolean;
};

const DoctorPendingDocsCard: React.FC<Props> = ({
  items,
  totalCount,
  isLoading,
}) => {
  const pendingItems = items ?? [];
  const count = totalCount ?? pendingItems.length;

  return (
    <Card className="gap-3 p-4">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-1 pl-1 pr-0">
        <div className="flex items-center gap-2 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">
            Pending Documentation
          </p>
          {!isLoading && (
            <Badge
              variant="secondary"
              className="rounded-full px-2 py-0 text-xs tabular-nums"
            >
              {count}
            </Badge>
          )}
        </div>
        <Link
          to="/reservations"
          className="inline-flex min-h-11 sm:min-h-0 shrink-0 items-center text-xs font-medium text-primary hover:underline"
        >
          Open schedule
        </Link>
      </CardHeader>

      <CardContent className="px-0 space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {SKELETON_KEYS.map((key) => (
              <div
                key={key}
                className="rounded-xl border border-gray-200 p-3 space-y-2"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-44" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : pendingItems.length === 0 ? (
          <p className="py-4 text-sm text-gray-500">
            All clinical documentation is up to date.
          </p>
        ) : (
          <div className="space-y-3">
            {pendingItems.map((item) => {
              const meta = getPendingDocMeta(item.kind, item.resume);

              const draftSearch = buildReservationLinkSearch(
                item.startTime,
                item.reservationId,
                item.resume,
              );

              return (
                <DoctorPatientCardShell
                  key={item.reservationId}
                  firstName={item.patientFirstName}
                  lastName={item.patientLastName}
                  avatarUrl={item.patientAvatarUrl}
                  treatmentName={item.treatmentName}
                  status={item.reservationStatus}
                  meta={
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      {formatVisitDateTime(item.startTime)}
                    </span>
                  }
                  badges={
                    <Badge
                      variant="outline"
                      className={`text-[11px] font-medium ${meta.badgeClassName}`}
                    >
                      {meta.badgeLabel}
                    </Badge>
                  }
                  action={
                    <Link
                      to="/reservations"
                      search={draftSearch}
                      className="inline-flex min-h-11 sm:min-h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-primary hover:bg-primary/5 hover:underline"
                    >
                      <span>{meta.actionLabel}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  }
                />
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DoctorPendingDocsCard;
