import { CalendarDays } from 'lucide-react';
import type React from 'react';

import CompactValue from '@/components/CompactValue';
import SummaryBreakdown from '@/components/SummaryBreakdown';

import { STATUS_OPTIONS } from '../components/reservationFilterDialogHelpers';
import type { Reservation } from '../components/types';

type Props = {
  count?: number;
  summary?: Record<Reservation['status'], number>;
};

const statusColors = {
  DONE: 'bg-[#10c4c5]',
  ENCOUNTER: 'bg-[#ee9c30]',
  PENDING: 'bg-primary',
  CANCELLED: 'bg-[#e36769]',
  NO_SHOW: 'bg-[#a4aabb]',
};

const HistorySummary: React.FC<Props> = ({ count, summary }) => (
  <section
    aria-label="Reservation summary"
    aria-busy={!summary}
    className="flex flex-wrap items-center gap-x-8 gap-y-5 border-b pb-6"
  >
    <div className="flex items-start gap-3 sm:border-r sm:pr-8">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eff1fc] text-primary">
        <CalendarDays className="size-[22px]" />
      </span>
      <div>
        <h2 className="text-xs font-semibold uppercase text-muted-foreground">
          Total reservations
        </h2>
        <p className="mt-2 text-[28px] leading-9 font-semibold tracking-tight tabular-nums">
          {count !== undefined ? <CompactValue value={count} /> : '—'}
        </p>
      </div>
    </div>
    <SummaryBreakdown
      loading={!summary}
      marker="bar"
      segments={STATUS_OPTIONS.map(({ value, label }) => ({
        label,
        count: summary?.[value] ?? 0,
        color: statusColors[value],
      }))}
    />
  </section>
);

export default HistorySummary;
