import React from 'react';
import ScrollContainer from 'react-indiana-drag-scroll';

import { cn } from '@/lib/utils';

import type { ReservationAddSlot } from './__types';
import type { Doctor, Reservation } from './types';
import WeekViewDayCell from './WeekViewDayCell';
import WeekViewDoctorHeader from './WeekViewDoctorHeader';
import {
  buildWeekDays,
  formatDayHeader,
  getFirstAvailableAddSlot,
  getReservationsForDoctorAndDay,
  isToday,
} from './weekViewHelpers';

type Props = {
  startDate: Date;
  doctors: Doctor[];
  reservations: Reservation[];
  validationReservations?: Reservation[];
  onSelectReservation?: (reservation: Reservation) => void;
  onAddSlot?: (slot: ReservationAddSlot) => void;
};

const WeekView: React.FC<Props> = ({
  startDate,
  doctors,
  reservations,
  validationReservations = reservations,
  onAddSlot,
  onSelectReservation,
}) => {
  const weekDays = buildWeekDays(startDate);
  const singleDoctor = doctors.length === 1;

  return (
    <ScrollContainer
      className="relative h-full w-full max-w-full bg-white rounded-lg border"
      hideScrollbars={false}
      ignoreElements="[data-reservation-card], [data-slot-drop-target]"
    >
      <div className={cn(singleDoctor ? 'w-full sm:min-w-max' : 'min-w-max')}>
        <WeekViewDoctorHeader doctors={doctors} />

        <div className="flex flex-col">
          {weekDays.map((day) => {
            const { dayName, dayNum } = formatDayHeader(day);
            const today = isToday(day);

            return (
              <div
                key={day.toISOString()}
                className="flex border-b last:border-b-0"
              >
                <div
                  className={cn(
                    'sticky left-0 z-10 w-16 sm:w-24 shrink-0 border-r p-2 sm:p-3 flex flex-col items-center justify-center',
                    today ? 'bg-(--primary-50)' : 'bg-gray-50',
                  )}
                >
                  <span
                    className={cn(
                      'text-xs font-medium uppercase',
                      today ? 'text-primary' : 'text-gray-500',
                    )}
                  >
                    {dayName}
                  </span>
                  <span
                    className={cn(
                      'text-lg font-semibold',
                      today ? 'text-primary' : 'text-gray-900',
                    )}
                  >
                    {dayNum}
                  </span>
                </div>

                {doctors.map((doctor) => {
                  const dayReservations = getReservationsForDoctorAndDay(
                    reservations,
                    doctor.id,
                    day,
                  );

                  const addSlot =
                    dayReservations.length === 0
                      ? getFirstAvailableAddSlot(
                          doctor,
                          day,
                          validationReservations,
                        )
                      : null;

                  return (
                    <WeekViewDayCell
                      key={doctor.id}
                      doctor={doctor}
                      singleDoctor={singleDoctor}
                      dayReservations={dayReservations}
                      addSlot={addSlot}
                      onAddSlot={onAddSlot}
                      onSelectReservation={onSelectReservation}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </ScrollContainer>
  );
};

export default WeekView;
