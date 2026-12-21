import React from 'react';

import { cn } from '@/lib/utils';

import { getWorkflowStatusVisual } from './reservationVisualHelpers';
import type { Reservation } from './types';

type ReservationStatus = Reservation['status'];

export {
  getReservationDisplayVisualState,
  getReservationVisualMeta,
  getReservationVisualState,
  getWorkflowStatusVisual,
} from './reservationVisualHelpers';

export type {
  ReservationVisualState,
  ReservationVisualStateMap,
} from './reservationVisualHelpers';

export { default as ReservationVisualIcon } from './ReservationVisualIcon';

type Props = {
  status: ReservationStatus;
  className?: string;
};

const ReservationStatusPill: React.FC<Props> = ({ status, className }) => {
  const statusVisual = getWorkflowStatusVisual(status);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-gray-700 ring-1 ring-black/5',
        className,
      )}
    >
      <span
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          statusVisual.dotClassName,
        )}
      />
      <span className="truncate">{statusVisual.label}</span>
    </span>
  );
};

export { ReservationStatusPill };

export default ReservationStatusPill;
