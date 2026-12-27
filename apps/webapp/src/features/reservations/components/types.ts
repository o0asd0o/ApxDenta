import type { ReservationStatus } from '@repo/domain/db';
import type { ReservationOralHygieneHabitsFormType } from '@repo/schemas';

import type { PeripheralSetUnitSummary } from '@/lib/peripheral-set-display';

export type ViewMode = 'Day' | 'Week';

export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  position: string;
  specialty?: string;
  todayAppointments: number;
  isAvailable: boolean;
  assignedTreatmentIds: string[];
}

export interface Patient {
  id: string;
  name: string;
  avatar?: string;
  email?: string;
  phoneNumber?: string;
  age?: number;
  gender?: 'MALE' | 'FEMALE';
  oralHygieneHabits?: ReservationOralHygieneHabitsFormType;
}

export interface Treatment {
  id: string;
  name: string;
}

export interface PeripheralSet {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  assignedUnits?: PeripheralSetUnitSummary[];
}

export interface Reservation {
  confirmedAt?: Date | null;
  hasMedicalRecord?: boolean;
  hasPaidBill?: boolean;
  hasUnpaidBill?: boolean;
  id: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  status: ReservationStatus;
  note?: string;
  doctor: Doctor;
  patient: Patient;
  treatment: Treatment;
  peripheralSet?: PeripheralSet | null;
}

export interface TimeSlot {
  hour: number;
  label: string;
}

export const TIME_SLOTS: TimeSlot[] = Array.from({ length: 12 }, (_, i) => {
  const hour = i + 6;
  const isPM = hour >= 12;
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;

  return {
    hour,
    label: `${displayHour}${isPM ? 'pm' : 'am'}`,
  };
});

export const HOUR_HEIGHT = 80;

export const BREAK_TIME = {
  start: 13,
  end: 14,
  label: 'BREAK TIME',
};
