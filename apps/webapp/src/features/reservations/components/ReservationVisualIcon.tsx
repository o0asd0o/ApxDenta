import React from 'react';

import { cn } from '@/lib/utils';

import {
  type ReservationVisualState,
  getReservationVisualMeta,
  getReservationVisualState,
} from './reservationVisualHelpers';
import type { Reservation } from './types';

type Props = {
  reservation: Reservation;
  visualState?: ReservationVisualState;
  className?: string;
};

const ReservationVisualIcon: React.FC<Props> = ({
  reservation,
  visualState,
  className,
}) => {
  const visual = getReservationVisualMeta(
    getReservationVisualState(reservation, visualState),
  );

  const Icon = visual.Icon;

  return (
    <span
      className={cn(
        'flex size-5 shrink-0 items-center justify-center rounded-md shadow-sm',
        visual.iconWrapClassName,
        className,
      )}
    >
      <Icon className={visual.iconClassName} />
    </span>
  );
};

export default ReservationVisualIcon;
