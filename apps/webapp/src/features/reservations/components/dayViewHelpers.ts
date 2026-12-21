import type { DragEndEvent } from '@dnd-kit/core';

import {
  addMinutes,
  createSlotFromMinutes,
  getDurationInMinutes,
  isReservationRangeAvailable,
} from './__helpers';
import type {
  ReservationAddSlot,
  ReservationRescheduleRequest,
} from './__types';
import type { Doctor, Reservation } from './types';
import { HOUR_HEIGHT } from './types';

const CURRENT_TIME_CAP_HOUR = 17;
const CURRENT_TIME_HIDE_AFTER_HOUR = 18;

export const getCurrentTimePosition = (
  currentMinutes: number,
  startMinutes: number,
) => {
  const cappedMinutes = Math.min(currentMinutes, CURRENT_TIME_CAP_HOUR * 60);
  const offset = cappedMinutes - startMinutes;

  return (offset / 60) * HOUR_HEIGHT;
};

export const isToday = (date: Date) => {
  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

export const shouldShowCurrentTimeIndicator = (
  date: Date,
  currentMinutes: number,
  startMinutes: number,
) =>
  isToday(date) &&
  currentMinutes >= startMinutes &&
  currentMinutes < CURRENT_TIME_HIDE_AFTER_HOUR * 60;

export const getReservationsForDoctor = (
  reservations: Reservation[],
  doctorId: string,
) => {
  return reservations.filter((r) => r.doctor.id === doctorId);
};

export const getAvailableAddSlot = (
  date: Date,
  doctor: Doctor,
  slotStartMinutes: number,
  validationReservations: Reservation[],
): ReservationAddSlot | null => {
  if (!doctor.isAvailable) return null;

  const { startTime, endTime } = createSlotFromMinutes(date, slotStartMinutes);

  const available = isReservationRangeAvailable({
    doctorId: doctor.id,
    startTime,
    endTime,
    reservations: validationReservations,
  });

  if (!available) return null;

  return {
    source: 'day',
    doctor,
    date,
    startTime,
    endTime,
  };
};

export const getSlotDropId = (doctorId: string, slotStartMinutes: number) => {
  return `slot:${doctorId}:${slotStartMinutes}`;
};

export const getSlotFromDropId = (id: string, doctors: Doctor[]) => {
  const [type, doctorId, slotStartMinutes] = id.split(':');

  if (type !== 'slot' || !doctorId || !slotStartMinutes) return null;

  const doctor = doctors.find((item) => item.id === doctorId);

  if (!doctor?.isAvailable) return null;

  return {
    doctor,
    slotStartMinutes: Number(slotStartMinutes),
  };
};

export const getRescheduleRequestFromDrag = (
  event: DragEndEvent,
  date: Date,
  doctors: Doctor[],
  validationReservations: Reservation[],
): ReservationRescheduleRequest | null => {
  const reservation = event.active.data.current?.reservation as
    | Reservation
    | undefined;

  const overId = event.over?.id;

  if (!reservation || overId == null) return null;

  const slot = getSlotFromDropId(String(overId), doctors);

  if (!slot) return null;

  const duration = reservation.duration;
  const { startTime } = createSlotFromMinutes(date, slot.slotStartMinutes);
  const endTime = addMinutes(startTime, duration);

  if (
    !isReservationRangeAvailable({
      doctorId: slot.doctor.id,
      startTime,
      endTime,
      reservations: validationReservations,
      ignoredReservationId: reservation.id,
    })
  ) {
    return null;
  }

  const hasChanged =
    reservation.doctor.id !== slot.doctor.id ||
    reservation.startTime.getTime() !== startTime.getTime() ||
    reservation.endTime.getTime() !== endTime.getTime();

  if (!hasChanged) return null;

  return {
    reservation,
    doctor: slot.doctor,
    startTime,
    endTime,
    duration: getDurationInMinutes(startTime, endTime),
    peripheralSetId: reservation.peripheralSet?.id ?? '',
  };
};

export const formatCurrentTime = (currentTime: Date) => {
  return currentTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};
