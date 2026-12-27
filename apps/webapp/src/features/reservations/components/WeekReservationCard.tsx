import { Badge } from '@repo/ui/components';
import React from 'react';

import { cn } from '@/lib/utils';

import {
  ReservationStatusPill,
  ReservationVisualIcon,
  getReservationVisualState,
  getReservationVisualMeta,
} from './reservationVisuals';
import type { Reservation } from './types';
import { formatTime } from './weekViewHelpers';

type Props = {
  reservation: Reservation;
  onSelectReservation?: (reservation: Reservation) => void;
};

const WeekReservationCard: React.FC<Props> = ({
  reservation,
  onSelectReservation,
}) => {
  const visualState = getReservationVisualState(reservation);

  const visual = getReservationVisualMeta(visualState);

  return (
    <button
      type="button"
      data-reservation-card
      onClick={() => onSelectReservation?.(reservation)}
      className={cn(
        'relative overflow-hidden w-full text-left rounded-lg border p-2 text-xs cursor-pointer hover:shadow-sm transition-shadow',
        visual.cardClassName,
      )}
    >
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-1.5">
          {reservation.confirmedAt && reservation.status === 'PENDING' && (
            <span
              title="Patient confirmed"
              aria-label="Patient confirmed"
              className="text-teal-800 font-bold"
            >
              ✓
            </span>
          )}
          <ReservationVisualIcon
            visualState={visualState}
            className="size-[18px]"
          />
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold leading-4 text-gray-900">
              {reservation.patient.name}
            </p>
            <p className="text-[10px] leading-[14px] text-gray-500">
              {formatTime(reservation.startTime)} -{' '}
              {formatTime(reservation.endTime)}
            </p>
          </div>
        </div>
        <ReservationStatusPill
          status={reservation.status}
          className="shrink-0 max-w-[94px] px-1.5 text-[9px]"
        />
      </div>
      <Badge
        variant="outline"
        className="ml-5 max-w-[calc(100%-1.25rem)] truncate rounded-full bg-white px-1.5 py-0 text-[9px] font-medium text-gray-700"
      >
        {reservation.treatment.name}
      </Badge>
    </button>
  );
};

export default WeekReservationCard;
