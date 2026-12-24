import type React from 'react';

import CompactValue from '@/components/CompactValue';
import { cn } from '@/lib/utils';

export type SummarySegment = {
  label: string;
  count: number;
  color: string;
};

type Props = {
  segments: SummarySegment[];
  loading: boolean;
  marker?: 'dot' | 'bar';
};

const SummaryBreakdown: React.FC<Props> = ({
  segments,
  loading,
  marker = 'dot',
}) => {
  const visible = segments.filter(({ count }) => count > 0);

  return (
    <div className="min-w-0 space-y-2.5">
      <div
        aria-hidden
        className={cn(
          'flex h-[7px] gap-0.5 rounded-sm',
          !visible.length && 'bg-muted',
        )}
      >
        {visible.map(({ label, color, count }) => (
          <span
            key={label}
            className={cn('min-w-px rounded-[2px]', color)}
            style={{ flex: count }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
        {segments.map(({ label, color, count }) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span
              className={cn(
                marker === 'dot'
                  ? 'size-1.5 rounded-full'
                  : 'h-1.5 w-3 rounded-[2px]',
                color,
              )}
            />
            {label}
            <span className="ml-0.5 font-medium text-foreground">
              {loading ? '—' : <CompactValue value={count} />}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default SummaryBreakdown;
