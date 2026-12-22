import React from 'react';

import { cn } from '@/lib/utils';

import {
  type ReservationVisualState,
  getReservationVisualMeta,
} from './reservationVisualHelpers';

type Props = {
  visualState: ReservationVisualState;
  className?: string;
};

const ReservationVisualIcon: React.FC<Props> = ({ visualState, className }) => {
  const visual = getReservationVisualMeta(visualState);

  const Icon = visual.Icon;

  return (
    <span
      title={visual.label}
      className={cn(
        'flex size-5 shrink-0 items-center justify-center rounded-md shadow-sm',
        visual.iconWrapClassName,
        className,
      )}
    >
      {visual.label && <span className="sr-only">{visual.label}</span>}
      <Icon className={visual.iconClassName} />
    </span>
  );
};

export default ReservationVisualIcon;
