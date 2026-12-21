import { CalendarDays } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

import { STATUS_OPTIONS } from '../components/reservationFilterDialogHelpers';
import { getWorkflowStatusVisual } from '../components/reservationVisualHelpers';
import type { Reservation } from '../components/types';

type Props = {
  count?: number;
  summary?: Record<Reservation['status'], number>;
};

const HistorySummary: React.FC<Props> = ({ count, summary }) => (
  <section
    aria-label="Reservation summary"
    aria-busy={!summary}
    className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b pb-4 sm:pb-5"
  >
    <div className="flex items-center gap-3 sm:border-r sm:pr-8">
      <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary">
        <CalendarDays className="size-5" />
      </span>
      <div>
        <h2 className="text-xs font-semibold uppercase text-muted-foreground">
          Total reservations
        </h2>
        <p className="text-2xl font-semibold tabular-nums">
          {count?.toLocaleString() ?? '—'}
        </p>
      </div>
    </div>
    <div className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-8">
      {STATUS_OPTIONS.map(({ value, label }) => (
        <div
          key={value}
          className="flex items-center gap-1.5 sm:block sm:space-y-1"
        >
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className={cn(
                'size-2 rounded-full',
                getWorkflowStatusVisual(value).dotClassName,
              )}
            />
            {label}
          </div>
          <div className="text-sm font-semibold tabular-nums sm:text-lg">
            {summary?.[value].toLocaleString() ?? '—'}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default HistorySummary;
