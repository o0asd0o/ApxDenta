import { Coffee } from 'lucide-react';
import React from 'react';

import { cn } from '@/lib/utils';

import type { ReservationAddSlot } from './__types';
import {
  getAvailableAddSlot,
  getReservationsForDoctor,
  getSlotDropId,
} from './dayViewHelpers';
import ReservationCard from './ReservationCard';
import ReservationSlotDropTarget from './ReservationSlotDropTarget';
import type { Doctor, Reservation } from './types';
import { BREAK_TIME, HOUR_HEIGHT, TIME_SLOTS } from './types';

type Props = {
  doctor: Doctor;
  singleDoctor?: boolean;
  date: Date;
  startHour: number;
  startMinutes: number;
  reservations: Reservation[];
  validationReservations: Reservation[];
  halfHourSlotOffsets: number[];
  onAddSlot?: (slot: ReservationAddSlot) => void;
  onSelectReservation?: (reservation: Reservation) => void;
};

const DayViewDoctorColumn: React.FC<Props> = ({
  doctor,
  singleDoctor = false,
  date,
  startHour,
  startMinutes,
  reservations,
  validationReservations,
  halfHourSlotOffsets,
  onAddSlot,
  onSelectReservation,
}) => (
  <div
    className={cn(
      'border-r last:border-r-0 relative',
      singleDoctor
        ? 'min-w-0 flex-1 sm:w-[340px] sm:flex-none'
        : 'w-[280px] sm:w-[340px] shrink-0',
      !doctor.isAvailable && 'bg-gray-100/50',
    )}
  >
    {TIME_SLOTS.map((slot) => (
      <div
        key={slot.hour}
        className="border-b border-dashed border-gray-200"
        style={{ height: `${HOUR_HEIGHT}px` }}
      />
    ))}

    <div
      className="absolute left-0 right-0 bg-gray-100/80 flex items-center justify-center"
      style={{
        top: `${(BREAK_TIME.start - startHour) * HOUR_HEIGHT}px`,
        height: `${(BREAK_TIME.end - BREAK_TIME.start) * HOUR_HEIGHT}px`,
      }}
    >
      <div className="flex items-center gap-2 text-gray-500">
        <Coffee className="size-4" />
        <span className="text-xs font-medium uppercase">
          {BREAK_TIME.label}
        </span>
      </div>
    </div>

    {!doctor.isAvailable && (
      <div className="absolute inset-0 flex items-start justify-center pt-20">
        <span className="text-sm text-gray-400 font-medium uppercase">
          NOT AVAILABLE
        </span>
      </div>
    )}

    {doctor.isAvailable &&
      getReservationsForDoctor(reservations, doctor.id).map((reservation) => (
        <ReservationCard
          key={reservation.id}
          reservation={reservation}
          onSelectReservation={onSelectReservation}
          startHour={startHour}
        />
      ))}

    {doctor.isAvailable &&
      halfHourSlotOffsets.map((slotStartMinutes) => {
        const addSlot = getAvailableAddSlot(
          date,
          doctor,
          slotStartMinutes,
          validationReservations,
        );

        const slotOffset = slotStartMinutes - startMinutes;

        return (
          <ReservationSlotDropTarget
            key={`${doctor.id}-${slotStartMinutes}`}
            id={getSlotDropId(doctor.id, slotStartMinutes)}
            top={(slotOffset / 60) * HOUR_HEIGHT + 4}
            addSlot={addSlot}
            onAddSlot={onAddSlot}
          />
        );
      })}
  </div>
);

export default DayViewDoctorColumn;
