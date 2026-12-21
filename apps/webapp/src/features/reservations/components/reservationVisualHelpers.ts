import { Check, Clock3, DollarSign, Hourglass, X } from 'lucide-react';
import type React from 'react';

import type { Reservation } from './types';

type ReservationStatus = Reservation['status'];

export type ReservationVisualState =
  | 'paid'
  | 'unpaid'
  | 'inTreatment'
  | 'registered'
  | 'cancelled'
  | 'noShow';

interface WorkflowStatusVisual {
  label: string;
  dotClassName: string;
}

interface PaymentVisual {
  cardClassName: string;
  iconWrapClassName: string;
  iconClassName: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

export const getWorkflowStatusVisual = (
  status: ReservationStatus,
): WorkflowStatusVisual => {
  switch (status) {
    case 'DONE':
      return {
        label: 'Finished',
        dotClassName: 'bg-emerald-500',
      };
    case 'ENCOUNTER':
      return {
        label: 'Doing Treatment',
        dotClassName: 'bg-amber-400',
      };
    case 'PENDING':
      return {
        label: 'Registered',
        dotClassName: 'bg-slate-400',
      };
    case 'CANCELLED':
      return {
        label: 'Cancelled',
        dotClassName: 'bg-rose-500',
      };
    case 'NO_SHOW':
      return {
        label: 'No Show',
        dotClassName: 'bg-gray-400',
      };
  }
};

export const getReservationVisualState = (
  reservation: Reservation,
  visualState?: ReservationVisualState,
): ReservationVisualState => {
  if (visualState) return visualState;

  switch (reservation.status) {
    case 'DONE':
      return reservation.hasUnpaidBill ? 'unpaid' : 'paid';
    case 'ENCOUNTER':
      return 'inTreatment';
    case 'PENDING':
      return 'registered';
    case 'CANCELLED':
      return 'cancelled';
    case 'NO_SHOW':
      return 'noShow';
  }
};

export type ReservationVisualStateMap = Partial<
  Record<Reservation['id'], ReservationVisualState>
>;

export const getReservationDisplayVisualState = (
  reservation: Reservation,
  visualStates?: ReservationVisualStateMap,
): ReservationVisualState => {
  return getReservationVisualState(reservation, visualStates?.[reservation.id]);
};

export const getReservationVisualMeta = (
  visualState: ReservationVisualState,
): PaymentVisual => {
  switch (visualState) {
    case 'paid':
      return {
        cardClassName: 'bg-emerald-50 border-emerald-200',
        iconWrapClassName: 'bg-emerald-500 text-white',
        iconClassName: 'size-3',
        Icon: Check,
      };
    case 'unpaid':
      return {
        cardClassName: 'bg-rose-50 border-rose-200',
        iconWrapClassName: 'bg-pink-500 text-white',
        iconClassName: 'size-3',
        Icon: DollarSign,
      };
    case 'inTreatment':
      return {
        cardClassName: 'bg-sky-50 border-sky-200',
        iconWrapClassName: 'bg-sky-500 text-white',
        iconClassName: 'size-3',
        Icon: Hourglass,
      };
    case 'registered':
      return {
        cardClassName: 'bg-blue-50 border-blue-200',
        iconWrapClassName: 'bg-blue-500 text-white',
        iconClassName: 'size-3',
        Icon: Hourglass,
      };
    case 'cancelled':
      return {
        cardClassName: 'bg-red-50 border-red-200',
        iconWrapClassName: 'bg-red-500 text-white',
        iconClassName: 'size-3',
        Icon: X,
      };
    case 'noShow':
      return {
        cardClassName: 'bg-gray-50 border-gray-200',
        iconWrapClassName: 'bg-gray-500 text-white',
        iconClassName: 'size-3',
        Icon: Clock3,
      };
  }
};
