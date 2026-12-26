import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import dayjs from 'dayjs';
import React, { useEffect, useMemo, useState } from 'react';
import ScrollContainer from 'react-indiana-drag-scroll';

import { cn } from '@/lib/utils';

import { createHalfHourSlotOffsets } from './__helpers';
import type {
  ReservationAddSlot,
  ReservationRescheduleRequest,
} from './__types';
import DayViewCurrentTimeIndicator from './DayViewCurrentTimeIndicator';
import DayViewDoctorColumn from './DayViewDoctorColumn';
import {
  formatCurrentTime,
  getCurrentTimePosition,
  getRescheduleRequestFromDrag,
  shouldShowCurrentTimeIndicator,
} from './dayViewHelpers';
import DayViewTimeGutter from './DayViewTimeGutter';
import DoctorColumn from './DoctorColumn';
import type { Doctor, Reservation } from './types';
import { TIME_SLOTS } from './types';

type Props = {
  date: Date;
  doctors: Doctor[];
  reservations: Reservation[];
  validationReservations?: Reservation[];
  onSelectReservation?: (reservation: Reservation) => void;
  onAddSlot?: (slot: ReservationAddSlot) => void;
  onRequestReschedule?: (request: ReservationRescheduleRequest) => void;
};

const DayView: React.FC<Props> = ({
  date,
  doctors,
  reservations,
  validationReservations = reservations,
  onAddSlot,
  onSelectReservation,
  onRequestReschedule,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const startHour = TIME_SLOTS[0].hour;
  const startMinutes = startHour * 60;
  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();

  const halfHourSlotOffsets = useMemo(
    () => createHalfHourSlotOffsets(TIME_SLOTS),
    [],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleDragEnd = (event: DragEndEvent) => {
    const request = getRescheduleRequestFromDrag(
      event,
      date,
      doctors,
      validationReservations,
    );

    if (!request) return;

    onRequestReschedule?.(request);
  };

  const singleDoctor = doctors.length === 1;

  return (
    <ScrollContainer
      className="relative h-full w-full max-w-full bg-white rounded-lg border"
      hideScrollbars={false}
      ignoreElements="[data-reservation-card], [data-slot-drop-target]"
    >
      <div className={cn(singleDoctor ? 'w-full sm:min-w-max' : 'min-w-max')}>
        <div className="sticky top-0 z-20 flex border-b bg-white">
          <div className="sticky left-0 z-10 flex h-[72px] w-14 sm:w-20 shrink-0 flex-col justify-center border-r bg-gray-50 px-2 sm:px-4">
            <span className="text-[10px] text-gray-500 font-medium">GMT</span>
            <br />
            <span className="text-[10px] text-gray-400">
              {dayjs(date).format('Z')}
            </span>
          </div>

          {doctors.map((doctor) => (
            <div
              key={doctor.id}
              className={cn(
                'border-r last:border-r-0',
                singleDoctor
                  ? 'min-w-0 flex-1 sm:w-[340px] sm:flex-none'
                  : 'w-[280px] sm:w-[340px] shrink-0',
                !doctor.isAvailable && 'bg-gray-50/50',
              )}
            >
              <DoctorColumn doctor={doctor} />
            </div>
          ))}
        </div>

        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="relative flex">
            <DayViewTimeGutter />

            {doctors.map((doctor) => (
              <DayViewDoctorColumn
                key={doctor.id}
                doctor={doctor}
                singleDoctor={singleDoctor}
                date={date}
                startHour={startHour}
                startMinutes={startMinutes}
                reservations={reservations}
                validationReservations={validationReservations}
                halfHourSlotOffsets={halfHourSlotOffsets}
                onAddSlot={onAddSlot}
                onSelectReservation={onSelectReservation}
              />
            ))}

            {shouldShowCurrentTimeIndicator(
              date,
              currentMinutes,
              startMinutes,
            ) && (
              <DayViewCurrentTimeIndicator
                top={getCurrentTimePosition(currentMinutes, startMinutes)}
                timeLabel={formatCurrentTime(currentTime)}
              />
            )}
          </div>
        </DndContext>
      </div>
    </ScrollContainer>
  );
};

export default DayView;
