import { useDraggable } from '@dnd-kit/core';
import { Badge } from '@repo/ui/components';
import React from 'react';

import { cn } from '@/lib/utils';

import ReservationVisualIcon from './ReservationVisualIcon';
import {
  ReservationStatusPill,
  getReservationVisualState,
  getReservationVisualMeta,
} from './reservationVisuals';
import type { Reservation } from './types';
import { HOUR_HEIGHT } from './types';

type Props = {
  reservation: Reservation;
  startHour: number;
  onSelectReservation?: (reservation: Reservation) => void;
};

const formatTime = (date: Date) => {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const getDisplayHeight = (duration: number) => {
  const durationHeight = (duration / 60) * HOUR_HEIGHT;

  const clampedHeight =
    duration <= 60 ? HOUR_HEIGHT : Math.min(durationHeight, HOUR_HEIGHT);

  return clampedHeight - 4;
};

const ReservationCard: React.FC<Props> = ({
  reservation,
  startHour,
  onSelectReservation,
}) => {
  const { startTime, endTime, duration, status, patient, treatment } =
    reservation;

  const visualState = getReservationVisualState(reservation);

  const visual = getReservationVisualMeta(visualState);

  const locked =
    !!reservation.hasMedicalRecord ||
    (status !== 'PENDING' && status !== 'ENCOUNTER');

  const { attributes, isDragging, listeners, setNodeRef, transform } =
    useDraggable({
      id: `reservation:${reservation.id}`,
      disabled: locked,
      data: { reservation },
    });

  const startMinutes = startTime.getHours() * 60 + startTime.getMinutes();
  const startOffset = startMinutes - startHour * 60;
  const top = (startOffset / 60) * HOUR_HEIGHT;
  const height = getDisplayHeight(duration);

  return (
    <button
      type="button"
      ref={setNodeRef}
      onClick={() => onSelectReservation?.(reservation)}
      {...listeners}
      {...(locked ? undefined : attributes)}
      data-reservation-card
      className={cn(
        'absolute text-left left-1 right-1 z-10 rounded-xl border p-2 overflow-hidden cursor-grab touch-none transition-shadow hover:shadow-md active:cursor-grabbing',
        locked && 'cursor-pointer active:cursor-pointer',
        isDragging && 'z-30 opacity-80 shadow-lg',
        visual.cardClassName,
      )}
      style={{
        top: `${top}px`,
        height: `${height}px`,
        maxHeight: `${HOUR_HEIGHT - 4}px`,
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
      }}
    >
      <div className="mb-1 flex items-start justify-between gap-2">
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
          <ReservationVisualIcon visualState={visualState} className="size-5" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold leading-4 text-gray-900">
              {patient.name}
            </p>
            <p className="truncate text-[11px] leading-[14px] text-gray-500">
              {formatTime(startTime)} › {formatTime(endTime)}
            </p>
          </div>
        </div>
        <ReservationStatusPill
          status={status}
          className="shrink-0 max-w-[118px]"
        />
      </div>

      <Badge
        variant="outline"
        className="ml-6 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-white px-2 py-0 text-[10px] font-medium text-gray-700"
      >
        {treatment.name}
      </Badge>
    </button>
  );
};

export default ReservationCard;
