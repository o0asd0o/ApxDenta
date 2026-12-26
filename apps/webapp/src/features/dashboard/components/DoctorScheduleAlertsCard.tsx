import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Skeleton,
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { Award, Calendar, ExternalLink } from 'lucide-react';
import React from 'react';

import { formatMonthYear } from '@/lib/utils';

import { formatDayOffRange, formatExpiryBadgeText } from '../__helpers';
import type {
  DoctorCertificationAlert,
  DoctorUpcomingDayOff,
} from '../__types';

type Props = {
  upcomingDaysOff?: DoctorUpcomingDayOff[];
  certificationAlerts?: DoctorCertificationAlert[];
  hasLinkedStaff: boolean;
  isLoading: boolean;
};

const DoctorScheduleAlertsCard: React.FC<Props> = ({
  upcomingDaysOff,
  certificationAlerts,
  hasLinkedStaff,
  isLoading,
}) => {
  const daysOff = upcomingDaysOff ?? [];
  const certifications = certificationAlerts ?? [];

  return (
    <Card className="gap-3 p-4">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-1 pl-1 pr-0">
        <p className="text-sm font-semibold text-gray-900">
          Schedule &amp; License Alerts
        </p>
        {hasLinkedStaff && (
          <Link
            to="/my-profile"
            className="inline-flex min-h-11 sm:min-h-0 shrink-0 items-center text-xs font-medium text-primary hover:underline"
          >
            My profile
          </Link>
        )}
      </CardHeader>

      <CardContent className="px-0 space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        ) : (
          <>
            <div className="space-y-2.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <Calendar className="size-3.5" aria-hidden="true" />
                Upcoming Days Off
              </p>
              {daysOff.length === 0 ? (
                <p className="text-sm text-gray-500 py-1">
                  No upcoming days off scheduled.
                </p>
              ) : (
                <div className="space-y-2">
                  {daysOff.map((dayOff) => (
                    <div
                      key={dayOff.id}
                      className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-gray-200 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {dayOff.name}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {formatDayOffRange(dayOff.from, dayOff.to)}
                        </p>
                      </div>
                      {dayOff.repeat && (
                        <Badge variant="secondary" className="text-xs shrink-0">
                          Recurring
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5 border-t border-gray-100 pt-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <Award className="size-3.5" aria-hidden="true" />
                License &amp; Credential Alerts
              </p>
              {certifications.length === 0 ? (
                <p className="text-sm text-gray-500 py-1">
                  No certifications expiring within 90 days.
                </p>
              ) : (
                <div className="space-y-2">
                  {certifications.map((cert) => {
                    const isExpired = cert.status === 'EXPIRED';

                    return (
                      <div
                        key={cert.id}
                        className="rounded-lg border border-gray-200 p-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900">
                              {cert.name}
                            </p>
                            <p className="truncate text-xs text-gray-600">
                              {cert.issuer}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              Expires: {formatMonthYear(cert.expiryDate)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge
                              variant="outline"
                              className={
                                isExpired
                                  ? 'border-rose-200 bg-rose-50 text-[11px] font-medium text-rose-700'
                                  : 'border-amber-200 bg-amber-50 text-[11px] font-medium text-amber-800'
                              }
                            >
                              {formatExpiryBadgeText(
                                cert.status,
                                cert.daysUntilExpiry,
                              )}
                            </Badge>
                            {cert.credentialUrl && (
                              <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${cert.name} credential`}
                                className="inline-flex min-h-11 min-w-11 sm:min-h-0 sm:min-w-0 items-center justify-center text-primary hover:text-primary/80"
                              >
                                <ExternalLink className="size-4" />
                              </a>
                            )}
                          </div>
                        </div>
                        {cert.credentialId && (
                          <p className="mt-1 text-xs text-gray-500">
                            Credential ID: {cert.credentialId}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default DoctorScheduleAlertsCard;
