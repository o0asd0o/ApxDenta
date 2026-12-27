import type { ReservationStatus } from '@repo/domain/db';
import { z } from 'zod';

import { assetFileUrl } from '@/components/inventory/asset-file-url';

import type {
  OralHygieneHabitsFormValues,
  PeripheralSetOption,
  ReservationRangeValidationContext,
  TreatmentOption,
} from './__types';
import { BREAK_TIME } from './types';
import type {
  Doctor,
  Patient,
  PeripheralSet,
  Reservation,
  TimeSlot,
} from './types';

const HALF_HOUR_MINUTES = 30;
const ONE_HOUR_MINUTES = 60;

type ApiAvatar = string | { url?: string | null } | null | undefined;

type ApiReservationDoctor = {
  id: string;
  firstName: string;
  lastName: string;
  position?: string | null;
  avatar?: ApiAvatar;
} | null;

type ApiReservationPatient = {
  id: string;
  name: string;
  avatar?: ApiAvatar;
} | null;

type ApiReservationTreatment = {
  id: string;
  name: string;
} | null;

type ApiReservationPeripheralSet = {
  id: string;
  name: string;
  description?: string | null;
  isActive?: boolean | null;
} | null;

type ApiReservation = {
  confirmedAt?: Date | null;
  hasMedicalRecord?: boolean;
  hasPaidBill?: boolean;
  hasUnpaidBill?: boolean;
  id: string;
  startTime: Date | string;
  endTime: Date | string;
  duration: number;
  status: ReservationStatus;
  note?: string | null;
  doctor: ApiReservationDoctor;
  patient: ApiReservationPatient;
  treatment: ApiReservationTreatment;
  peripheralSet?: ApiReservationPeripheralSet;
};

type ApiDoctor = {
  id: string;
  firstName: string;
  lastName: string;
  position?: string | null;
  specialistRecord?: { title: string } | null;
  status?: string | null;
  avatar?: ApiAvatar;
  assignedServices?: { id: string; name: string }[] | null;
};

type ApiPatient = {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: ApiAvatar;
  email?: string | null;
  phoneNumber?: string | null;
  age?: number | null;
  gender?: 'MALE' | 'FEMALE' | null;
  dentalCareStart?: string | null;
  lastDentalVisit?: string | null;
  oralHygieneDuration?: string | null;
  washTeethFrequency?: string | null;
  changeToothBrushFrequency?: string | null;
  usingDentalFloss?: boolean | null;
  usingMouthWash?: boolean | null;
};

type ApiTreatment = {
  id: string;
  name: string;
  duration?: number | null;
  averageDuration?: number | null;
  pricePerDuration?: number | null;
  startingPrice?: number | null;
};

type ApiPeripheralSetUnit = {
  id: string;
  identifier: string;
  peripheralName: string;
  peripheralSku?: string | null;
};

type ApiPeripheralSet = {
  id: string;
  name: string;
  description?: string | null;
  isActive?: boolean | null;
  assignedUnits?: ApiPeripheralSetUnit[] | null;
};

const avatarUrlSchema = z.union([
  z.string().min(1),
  z
    .object({ url: z.string().nullish() })
    .transform((avatar) => avatar.url ?? undefined),
  z.null().transform(() => undefined),
  z.undefined().transform(() => undefined),
]);

const getAvatarUrl = (avatar: ApiAvatar): string | undefined => {
  const parsed = avatarUrlSchema.safeParse(avatar);

  return parsed.success ? parsed.data : undefined;
};

const mapPatientOralHygieneHabits = (
  patient: ApiPatient,
): OralHygieneHabitsFormValues | undefined => {
  if (
    !patient.dentalCareStart ||
    !patient.lastDentalVisit ||
    !patient.oralHygieneDuration ||
    !patient.washTeethFrequency ||
    !patient.changeToothBrushFrequency ||
    patient.usingDentalFloss === null ||
    patient.usingDentalFloss === undefined ||
    patient.usingMouthWash === null ||
    patient.usingMouthWash === undefined
  ) {
    return undefined;
  }

  return {
    dentalCareStart: patient.dentalCareStart,
    lastDentalVisit: patient.lastDentalVisit,
    oralHygieneDuration: patient.oralHygieneDuration,
    washTeethFrequency: patient.washTeethFrequency,
    changeToothBrushFrequency: patient.changeToothBrushFrequency,
    usingDentalFloss: patient.usingDentalFloss,
    usingMouthWash: patient.usingMouthWash,
  };
};

export const mapApiDoctorToReservationDoctor = (doctor: ApiDoctor): Doctor => {
  const avatar = getAvatarUrl(doctor.avatar);
  const position = doctor.position?.trim();

  return {
    id: doctor.id,
    firstName: doctor.firstName,
    lastName: doctor.lastName,
    avatar: avatar ? assetFileUrl(avatar) : undefined,
    position: position && position !== 'N/A' ? position : 'Dentist',
    specialty: doctor.specialistRecord?.title.trim(),
    todayAppointments: 0,
    isAvailable: doctor.status ? doctor.status === 'ACTIVE' : true,
    assignedTreatmentIds:
      doctor.assignedServices?.map((treatment) => treatment.id) ?? [],
  };
};

export const mapApiPatientToReservationPatient = (
  patient: ApiPatient,
): Patient => ({
  id: patient.id,
  name: `${patient.firstName} ${patient.lastName}`.trim(),
  avatar: getAvatarUrl(patient.avatar),
  email: patient.email ?? undefined,
  phoneNumber: patient.phoneNumber ?? undefined,
  age: patient.age ?? undefined,
  gender: patient.gender ?? undefined,
  oralHygieneHabits: mapPatientOralHygieneHabits(patient),
});

export const mapApiTreatmentToTreatmentOption = (
  treatment: ApiTreatment,
): TreatmentOption => ({
  id: treatment.id,
  name: treatment.name,
  duration: Math.max(
    Math.round(
      (treatment.averageDuration ?? treatment.duration ?? 1) * ONE_HOUR_MINUTES,
    ),
    HALF_HOUR_MINUTES,
  ),
  pricePerDuration: treatment.startingPrice ?? treatment.pricePerDuration ?? 0,
});

export const treatmentHoursToMinutes = (hours: number) => {
  return Math.max(Math.round(hours * ONE_HOUR_MINUTES), HALF_HOUR_MINUTES);
};

export const formatTreatmentDuration = (durationMinutes: number) => {
  if (durationMinutes === HALF_HOUR_MINUTES) return '30m';

  const hours = durationMinutes / ONE_HOUR_MINUTES;

  const formattedHours = Number.isInteger(hours)
    ? String(hours)
    : hours.toFixed(1);

  return `${formattedHours}hr`;
};

export const mapApiPeripheralSetToPeripheralSet = (
  peripheralSet: ApiPeripheralSet,
): PeripheralSet => ({
  id: peripheralSet.id,
  name: peripheralSet.name,
  description: peripheralSet.description ?? undefined,
  isActive: peripheralSet.isActive ?? true,
  assignedUnits: (peripheralSet.assignedUnits ?? []).map((unit) => ({
    id: unit.id,
    identifier: unit.identifier,
    peripheralName: unit.peripheralName,
    peripheralSku: unit.peripheralSku ?? undefined,
  })),
});

export const markPeripheralSetAvailability = (
  peripheralSets: PeripheralSet[],
  startTime: Date,
  endTime: Date,
  reservations: Reservation[],
): PeripheralSetOption[] => {
  return peripheralSets.map((set) => {
    const occupied = reservations.some(
      (reservation) =>
        reservation.status !== 'CANCELLED' &&
        reservation.peripheralSet?.id === set.id &&
        rangesOverlap(
          startTime,
          endTime,
          reservation.startTime,
          reservation.endTime,
        ),
    );

    return { ...set, isAvailable: !occupied };
  });
};

export const mapApiReservationToReservation = (
  reservation: ApiReservation,
): Reservation | null => {
  if (!reservation.doctor || !reservation.patient || !reservation.treatment) {
    return null;
  }

  return {
    id: reservation.id,
    startTime: new Date(reservation.startTime),
    endTime: new Date(reservation.endTime),
    duration: reservation.duration,
    status: reservation.status,
    confirmedAt: reservation.confirmedAt,
    hasMedicalRecord: reservation.hasMedicalRecord,
    hasPaidBill: reservation.hasPaidBill,
    hasUnpaidBill: reservation.hasUnpaidBill,
    note: reservation.note ?? undefined,
    doctor: mapApiDoctorToReservationDoctor(reservation.doctor),
    patient: {
      id: reservation.patient.id,
      name: reservation.patient.name,
      avatar: getAvatarUrl(reservation.patient.avatar),
    },
    treatment: reservation.treatment,
    peripheralSet: reservation.peripheralSet
      ? mapApiPeripheralSetToPeripheralSet(reservation.peripheralSet)
      : null,
  };
};

export const getDateKey = (date: Date) => date.toISOString().slice(0, 10);

export const getWeekStart = (date: Date) => {
  const monday = new Date(date);
  monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));

  return monday;
};

export const getDateAtTime = (date: Date, time: string) => {
  const [hour = '0', minute = '0'] = time.split(':');
  const nextDate = new Date(date);
  nextDate.setHours(Number(hour), Number(minute), 0, 0);

  return nextDate;
};

export const formatTimeValue = (date: Date) => {
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');

  return `${hour}:${minute}`;
};

export const formatDisplayTime = (value: string) => {
  const [hour = '0', minute = '0'] = value.split(':');
  const date = new Date();
  date.setHours(Number(hour), Number(minute), 0, 0);

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export const addMinutes = (date: Date, minutes: number) => {
  const nextDate = new Date(date);
  nextDate.setMinutes(nextDate.getMinutes() + minutes);

  return nextDate;
};

export const getDurationInMinutes = (startTime: Date, endTime: Date) => {
  return Math.round((endTime.getTime() - startTime.getTime()) / 60000);
};

export const isSameCalendarDay = (left: Date, right: Date) => {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
};

export const rangesOverlap = (
  startTime: Date,
  endTime: Date,
  compareStart: Date,
  compareEnd: Date,
) => startTime < compareEnd && endTime > compareStart;

export const crossesBreakTime = (
  date: Date,
  startTime: Date,
  endTime: Date,
) => {
  const breakStart = new Date(date);
  breakStart.setHours(BREAK_TIME.start, 0, 0, 0);

  const breakEnd = new Date(date);
  breakEnd.setHours(BREAK_TIME.end, 0, 0, 0);

  return rangesOverlap(startTime, endTime, breakStart, breakEnd);
};

export const getReservationConflict = ({
  startTime,
  endTime,
  reservations,
  peripheralSetId,
  ignoredReservationId,
}: ReservationRangeValidationContext) => {
  return reservations.find((reservation) => {
    if (
      reservation.id === ignoredReservationId ||
      reservation.status === 'CANCELLED'
    )
      return false;

    if (!isSameCalendarDay(reservation.startTime, startTime)) return false;

    if (peripheralSetId) {
      return (
        reservation.peripheralSet?.id === peripheralSetId &&
        rangesOverlap(
          startTime,
          endTime,
          reservation.startTime,
          reservation.endTime,
        )
      );
    }

    return rangesOverlap(
      startTime,
      endTime,
      reservation.startTime,
      reservation.endTime,
    );
  });
};

export const isReservationRangeAvailable = (
  context: ReservationRangeValidationContext,
) => {
  if (context.endTime <= context.startTime) return false;

  if (crossesBreakTime(context.startTime, context.startTime, context.endTime)) {
    return false;
  }

  return !getReservationConflict(context);
};

export const createOneHourSlot = (date: Date, hour: number) => {
  const startTime = new Date(date);
  startTime.setHours(hour, 0, 0, 0);

  return {
    startTime,
    endTime: addMinutes(startTime, ONE_HOUR_MINUTES),
  };
};

export const createSlotFromMinutes = (date: Date, minutes: number) => {
  const startTime = new Date(date);
  startTime.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);

  return {
    startTime,
    endTime: addMinutes(startTime, ONE_HOUR_MINUTES),
  };
};

export const createHalfHourSlotOffsets = (slots: TimeSlot[]) => {
  const firstHour = slots[0]?.hour ?? 6;
  const lastHour = slots.at(-1)?.hour ?? 17;
  const offsets: number[] = [];

  for (
    let totalMinutes = firstHour * ONE_HOUR_MINUTES;
    totalMinutes <= lastHour * ONE_HOUR_MINUTES;
    totalMinutes += HALF_HOUR_MINUTES
  ) {
    offsets.push(totalMinutes);
  }

  return offsets;
};

export const createTimeOptions = (slots: TimeSlot[]) => {
  const firstHour = slots[0]?.hour ?? 6;
  const lastHour = (slots.at(-1)?.hour ?? 17) + 1;
  const options: string[] = [];

  for (
    let totalMinutes = firstHour * ONE_HOUR_MINUTES;
    totalMinutes <= lastHour * ONE_HOUR_MINUTES;
    totalMinutes += HALF_HOUR_MINUTES
  ) {
    const hour = Math.floor(totalMinutes / ONE_HOUR_MINUTES);
    const minute = totalMinutes % ONE_HOUR_MINUTES;
    options.push(
      `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    );
  }

  return options;
};

export const getMockTreatmentOptions = (
  reservations: Reservation[],
): TreatmentOption[] => {
  const durationsByName = new Map<string, number>([
    ['General Checkup', 60],
    ['Scaling', 60],
    ['Extraction', 90],
    ['Bleaching', 60],
    ['Filling', 60],
    ['Tooth Scaling', 60],
    ['Tooth Extraction', 90],
    ['Tooth Braces (Metal)', 120],
  ]);

  const pricesByName = new Map<string, number>([
    ['General Checkup', 750],
    ['Scaling', 750],
    ['Extraction', 300],
    ['Bleaching', 500],
    ['Filling', 450],
    ['Tooth Scaling', 750],
    ['Tooth Extraction', 300],
    ['Tooth Braces (Metal)', 3000],
  ]);

  const treatments = new Map<string, TreatmentOption>();

  for (const reservation of reservations) {
    const treatment = reservation.treatment;

    const duration =
      durationsByName.get(treatment.name) ??
      reservation.duration ??
      ONE_HOUR_MINUTES;

    treatments.set(treatment.id, {
      ...treatment,
      duration,
      pricePerDuration: pricesByName.get(treatment.name) ?? 500,
    });
  }

  const seededTreatments: TreatmentOption[] = [
    {
      id: 'mock-tooth-scaling',
      name: 'Tooth Scaling',
      duration: 60,
      pricePerDuration: 750,
    },
    {
      id: 'mock-tooth-extraction',
      name: 'Tooth Extraction',
      duration: 90,
      pricePerDuration: 300,
    },
    {
      id: 'mock-tooth-braces-metal',
      name: 'Tooth Braces (Metal)',
      duration: 120,
      pricePerDuration: 3000,
    },
  ];

  for (const treatment of seededTreatments) {
    treatments.set(treatment.id, treatment);
  }

  return Array.from(treatments.values());
};

export const getMockPatientOptions = (
  reservations: Reservation[],
): Patient[] => {
  const patients = new Map<string, Patient>();

  for (const reservation of reservations) {
    patients.set(reservation.patient.id, reservation.patient);
  }

  return Array.from(patients.values());
};

export const createLocalReservationId = () => {
  return `local-reservation-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};
