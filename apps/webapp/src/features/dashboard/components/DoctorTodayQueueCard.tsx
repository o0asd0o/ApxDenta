import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Skeleton,
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { AlertTriangle, Armchair, ArrowUpRight, Clock } from 'lucide-react';
import React from 'react';

import {
  buildReservationLinkSearch,
  formatClockWindow,
  getQueueProgressBadge,
} from '../__helpers';
import type { DoctorQueueItem } from '../__types';
import DoctorPatientCardShell from './DoctorPatientCardShell';

const SKELETON_KEYS = ['queue-1', 'queue-2', 'queue-3'];

type Props = {
  items?: DoctorQueueItem[];
  isLoading: boolean;
};

const DoctorTodayQueueCard: React.FC<Props> = ({ items, isLoading }) => {
  const queue = items ?? [];

  return (
    <Card className="gap-3 p-4 h-full">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-1 pl-1 pr-0">
        <div className="flex items-center gap-2 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">
            Today&apos;s Queue
          </p>
          {!isLoading && (
            <Badge
              variant="secondary"
              className="rounded-full px-2 py-0 text-xs tabular-nums"
            >
              {queue.length}
            </Badge>
          )}
        </div>
        <Link
          to="/reservations"
          className="inline-flex min-h-11 sm:min-h-0 shrink-0 items-center text-xs font-medium text-primary hover:underline"
        >
          View schedule
        </Link>
      </CardHeader>

      <CardContent className="px-0 space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {SKELETON_KEYS.map((key) => (
              <div
                key={key}
                className="rounded-xl border border-gray-200 p-3 space-y-2.5"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </div>
                <Skeleton className="h-5 w-40" />
              </div>
            ))}
          </div>
        ) : queue.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center">
            <p className="text-sm font-medium text-gray-700">
              No reservations scheduled for today.
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Check your schedule for upcoming visits or add a new reservation.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {queue.map((item) => {
              const progressBadge = getQueueProgressBadge(item);

              const reservationSearch = buildReservationLinkSearch(
                item.startTime,
                item.reservationId,
              );

              return (
                <DoctorPatientCardShell
                  key={item.reservationId}
                  firstName={item.patientFirstName}
                  lastName={item.patientLastName}
                  avatarUrl={item.patientAvatarUrl}
                  treatmentName={item.treatmentName}
                  status={item.status}
                  meta={
                    <>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        {formatClockWindow(item.startTime, item.endTime)}
                      </span>
                      {item.peripheralSetName && (
                        <span className="inline-flex items-center gap-1">
                          <Armchair
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          {item.peripheralSetName}
                        </span>
                      )}
                    </>
                  }
                  badges={
                    <>
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-medium ${progressBadge.className}`}
                      >
                        {progressBadge.label}
                      </Badge>
                      {item.allergies.map((allergy) => (
                        <Badge
                          key={`allergy-${allergy}`}
                          variant="outline"
                          className="gap-1 border-rose-200 bg-rose-50 text-[11px] font-medium text-rose-700"
                        >
                          <AlertTriangle
                            className="size-3 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Allergy: {allergy}</span>
                        </Badge>
                      ))}
                      {item.particularSickness.map((condition) => (
                        <Badge
                          key={`condition-${condition}`}
                          variant="outline"
                          className="gap-1 border-amber-200 bg-amber-50 text-[11px] font-medium text-amber-800"
                        >
                          <AlertTriangle
                            className="size-3 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{condition}</span>
                        </Badge>
                      ))}
                    </>
                  }
                  action={
                    <Link
                      to="/reservations"
                      search={reservationSearch}
                      className="inline-flex min-h-11 sm:min-h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-primary hover:bg-primary/5 hover:underline"
                    >
                      <span>Open visit</span>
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

export default DoctorTodayQueueCard;
