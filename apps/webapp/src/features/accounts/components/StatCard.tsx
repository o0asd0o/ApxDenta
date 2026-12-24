import type React from 'react';
import type { ReactNode } from 'react';

import CompactValue from '@/components/CompactValue';

type Props = { title: string; value: number; icon: ReactNode };

const StatCard: React.FC<Props> = ({ title, value, icon }) => {
  return (
    <div className="flex items-start gap-3 @min-[42rem]:px-5 @min-[42rem]:first:pl-0">
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-slate-50 text-slate-500">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="mb-1 text-xs font-medium uppercase text-slate-500">
          {title}
        </p>
        <div className="flex flex-wrap items-baseline gap-x-3">
          <span className="text-2xl font-bold tracking-tight">
            <CompactValue value={value} format="currency" />
          </span>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
