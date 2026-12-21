import { Armchair, CircleDollarSign } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

type Props = {
  kind?: 'products' | 'sets';
  value: string;
  count: number;
  segments: { label: string; count: number; color: string }[];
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
  const Icon = sets ? Armchair : CircleDollarSign;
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
            {loading ? '—' : count}
          </strong>
          {noun}
          {count !== 1 && 's'}
        </div>
        <div
          aria-hidden
          className={cn(
            'flex h-[7px] gap-0.5 rounded-sm',
            !count && 'bg-muted',
          )}
        >
          {segments
            .filter((s) => s.count > 0)
            .map((s) => (
              <span
                key={s.label}
                className={cn('min-w-px rounded-[2px]', s.color)}
                style={{ flex: s.count }}
              />
            ))}
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
          {segments.map((s) => (
            <span key={s.label} className="inline-flex items-center gap-1.5">
              <span className={cn('size-1.5 rounded-full', s.color)} />
              {s.label}
              <span className="ml-0.5 font-medium text-foreground">
                {loading ? '—' : s.count}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AssetSummary;
