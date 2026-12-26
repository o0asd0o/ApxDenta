import { Badge } from '@repo/ui/components';
import { Plus } from 'lucide-react';
import React from 'react';

import { cn } from '@/lib/utils';

import type { ReservationAddSlot } from './__types';
import type { Doctor, Reservation } from './types';
import WeekReservationCard from './WeekReservationCard';

type Props = {
  doctor: Doctor;
  singleDoctor?: boolean;
  dayReservations: Reservation[];
  addSlot: ReservationAddSlot | null;
  onAddSlot?: (slot: ReservationAddSlot) => void;
  onSelectReservation?: (reservation: Reservation) => void;
};

const WeekViewDayCell: React.FC<Props> = ({
  doctor,
  singleDoctor = false,
  dayReservations,
  addSlot,
  onAddSlot,
  onSelectReservation,
}) => (
  <div
    className={cn(
      'relative border-r last:border-r-0 p-2 min-h-[100px]',
      singleDoctor
        ? 'min-w-0 flex-1 sm:w-[340px] sm:flex-none'
        : 'w-[280px] sm:w-[340px] shrink-0',
      !doctor.isAvailable && 'bg-gray-100/50',
    )}
  >
    {!doctor.isAvailable ? (
      <div className="h-full flex items-center justify-center">
        <span className="text-xs text-gray-400 uppercase">Not Available</span>
      </div>
    ) : dayReservations.length === 0 ? (
      <button
        type="button"
        disabled={!addSlot}
        className="group flex h-full min-h-[84px] w-full items-center justify-center rounded-lg border border-dashed border-transparent text-xs text-gray-400 transition-colors enabled:hover:border-primary/40 enabled:hover:bg-primary/5 enabled:hover:text-primary disabled:cursor-not-allowed"
        onClick={() => {
          if (addSlot) onAddSlot?.(addSlot);
        }}
      >
        <span className="group-hover:hidden">No appointments</span>
        <span className="hidden items-center gap-2 font-medium group-hover:flex">
          <Plus className="size-4" />
          Add appointment
        </span>
      </button>
    ) : (
      <div className="space-y-2">
        {dayReservations.slice(0, 3).map((reservation) => (
          <WeekReservationCard
            key={reservation.id}
            reservation={reservation}
            onSelectReservation={onSelectReservation}
          />
        ))}
        {dayReservations.length > 3 && (
          <Badge variant="secondary" className="text-[10px]">
            +{dayReservations.length - 3} more
          </Badge>
        )}
      </div>
    )}
  </div>
);

export default WeekViewDayCell;
