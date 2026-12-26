import {
  Contrast,
  ReceiptText,
  Check,
  Clock3,
  PhilippinePeso,
  Hourglass,
  X,
} from 'lucide-react';
import type React from 'react';

import type { Reservation } from './types';

type ReservationStatus = Reservation['status'];

export type ReservationVisualState =
  | 'finished'
  | 'unbilled'
  | 'partial'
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
  label?: string;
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
  reservation: Pick<Reservation, 'status' | 'hasPaidBill' | 'hasUnpaidBill'>,
): ReservationVisualState => {
  switch (reservation.status) {
    case 'DONE':
      if (
        reservation.hasPaidBill === undefined &&
        reservation.hasUnpaidBill === undefined
      )
        return 'finished';

      return billingState(
        !!reservation.hasPaidBill,
        !!reservation.hasUnpaidBill,
      );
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

export function billingState(paid: boolean, unpaid: boolean) {
  if (paid) return unpaid ? 'partial' : 'paid';

  return unpaid ? 'unpaid' : 'unbilled';
}

export const billingLabels = {
  unbilled: 'Not billed',
  unpaid: 'Unpaid',
  partial: 'Partially paid',
  paid: 'Fully paid',
};

export const getReservationVisualMeta = (
  visualState: ReservationVisualState,
): PaymentVisual => {
  switch (visualState) {
    case 'partial':
      return {
        label: billingLabels.partial,
        cardClassName: 'bg-amber-50 border-amber-200',
        iconWrapClassName: 'bg-amber-600 text-white',
        iconClassName: 'size-3',
        Icon: Contrast,
      };
    case 'unbilled':
      return {
        label: billingLabels.unbilled,
        cardClassName: 'bg-slate-50 border-slate-200',
        iconWrapClassName: 'bg-slate-500 text-white',
        iconClassName: 'size-3',
        Icon: ReceiptText,
      };
    case 'finished':
    case 'paid':
      return {
        label: visualState === 'finished' ? 'Finished' : 'Issued bills paid',
        cardClassName: 'bg-emerald-50 border-emerald-200',
        iconWrapClassName: 'bg-emerald-500 text-white',
        iconClassName: 'size-3',
        Icon: Check,
      };
    case 'unpaid':
      return {
        label: billingLabels.unpaid,
        cardClassName: 'bg-rose-50 border-rose-200',
        iconWrapClassName: 'bg-pink-500 text-white',
        iconClassName: 'size-3',
        Icon: PhilippinePeso,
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
