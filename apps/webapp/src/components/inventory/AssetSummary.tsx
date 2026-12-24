import { Armchair, Banknote } from 'lucide-react';
import type React from 'react';

import CompactValue from '@/components/CompactValue';
import SummaryBreakdown, {
  type SummarySegment,
} from '@/components/SummaryBreakdown';

type Props = {
  kind?: 'products' | 'sets';
  value: React.ReactNode;
  count: number;
  segments: SummarySegment[];
  loading: boolean;
  error: boolean;
};

export const AssetSummary: React.FC<Props> = ({
  kind = 'products',
  value,
  count,
  segments,
  loading,
  error,
}: Props) => {
  const sets = kind === 'sets';
  const Icon = sets ? Armchair : Banknote;
  const noun = sets ? 'set' : 'product';

  if (error)
    return (
      <p role="alert" className="px-6 py-10 text-sm text-destructive">
        Unable to load {sets ? 'set' : 'inventory'} totals.
      </p>
    );

  return (
    <section
      aria-label={sets ? 'Peripheral set summary' : 'Inventory summary'}
      aria-busy={loading}
      className="flex flex-wrap items-center gap-x-8 gap-y-5 px-5 pt-8 pb-6 sm:px-6"
    >
      <div className="flex items-start gap-3 sm:border-r sm:pr-8">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eff1fc] text-primary">
          <Icon className="size-[22px]" />
        </span>
        <div>
          <h2 className="text-xs font-semibold uppercase text-muted-foreground">
            {sets ? 'Assigned units' : 'Total asset value'}
          </h2>
          <p className="mt-2 text-[28px] leading-9 font-semibold tracking-tight tabular-nums">
            {loading ? '—' : value}
          </p>
        </div>
      </div>
      <div className="min-w-0 space-y-2.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <strong className="text-[21px] leading-6 font-semibold text-foreground">
            {loading ? '—' : <CompactValue value={count} />}
          </strong>
          {noun}
          {count !== 1 && 's'}
        </div>
        <SummaryBreakdown segments={segments} loading={loading} />
      </div>
    </section>
  );
};

export default AssetSummary;
