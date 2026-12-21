import type {
  ReservationFilterType,
  ReservationTimeOfDay,
} from './reservationFilters';
import type { Reservation } from './types';

type ReservationStatus = Reservation['status'];

export type Option<T extends string> = {
  label: string;
  value: T;
};

export const STATUS_OPTIONS: Option<ReservationStatus>[] = [
  { label: 'Finished', value: 'DONE' },
  { label: 'Doing Treatment', value: 'ENCOUNTER' },
  { label: 'Registered', value: 'PENDING' },
  { label: 'Cancelled', value: 'CANCELLED' },
  { label: 'No Show', value: 'NO_SHOW' },
];

export const TIME_OPTIONS: Option<ReservationTimeOfDay>[] = [
  { label: 'Morning', value: 'morning' },
  { label: 'Afternoon', value: 'afternoon' },
];

export const toggleValue = <T extends string>(
  values: T[] | undefined,
  value: T,
) => {
  if (values?.includes(value)) {
    return values.filter((item) => item !== value);
  }

  return [...(values ?? []), value];
};

export const compactFilters = (
  filters: ReservationFilterType,
): ReservationFilterType => {
  const compact: ReservationFilterType = {};

  if (filters.statuses?.length) compact.statuses = filters.statuses;

  if (filters.treatmentIds?.length) {
    compact.treatmentIds = filters.treatmentIds;
  }

  if (filters.timeOfDay?.length) compact.timeOfDay = filters.timeOfDay;

  if (filters.hasNotes) compact.hasNotes = true;

  return compact;
};
