import { createOneHourSlot, isReservationRangeAvailable } from './__helpers';
import type { ReservationAddSlot } from './__types';
import type { Doctor, Reservation } from './types';
import { TIME_SLOTS } from './types';

export const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const formatTime = (date: Date) => {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export const buildWeekDays = (startDate: Date) => {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);

    return date;
  });
};

export const formatDayHeader = (date: Date) => {
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
  const dayNum = date.getDate();

  return { dayName, dayNum };
};

export const isToday = (date: Date) => {
  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

export const getReservationsForDoctorAndDay = (
  reservations: Reservation[],
  doctorId: string,
  date: Date,
) => {
  return reservations.filter((r) => {
    const reservationDate = new Date(r.startTime);

    return (
      r.doctor.id === doctorId &&
      reservationDate.getDate() === date.getDate() &&
      reservationDate.getMonth() === date.getMonth() &&
      reservationDate.getFullYear() === date.getFullYear()
    );
  });
};

export const getFirstAvailableAddSlot = (
  doctor: Doctor,
  date: Date,
  validationReservations: Reservation[],
): ReservationAddSlot | null => {
  if (!doctor.isAvailable) return null;

  for (const timeSlot of TIME_SLOTS) {
    const { startTime, endTime } = createOneHourSlot(date, timeSlot.hour);

    if (
      isReservationRangeAvailable({
        doctorId: doctor.id,
        startTime,
        endTime,
        reservations: validationReservations,
      })
    ) {
      return {
        source: 'week',
        doctor,
        date,
        startTime,
        endTime,
      };
    }
  }

  return null;
};
