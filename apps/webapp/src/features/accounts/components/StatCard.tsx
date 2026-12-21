import type React from 'react';
import type { ReactNode } from 'react';

import { money } from '../__helpers';

type Props = { title: string; value: number; icon: ReactNode; pesos?: number };

const StatCard: React.FC<Props> = ({ title, value, icon, pesos }) => {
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
          <span className="text-2xl font-bold tracking-tight break-all">
            {money(value)}
          </span>
          {!!pesos && (
            <span
              className="text-sm font-medium text-slate-500 break-all"
              title="Peripheral value in PHP"
            >
              +{' '}
              {pesos.toLocaleString('en-PH', {
                style: 'currency',
                currency: 'PHP',
              })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
