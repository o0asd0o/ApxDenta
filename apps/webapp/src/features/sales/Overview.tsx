import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Banknote, ChartNoAxesCombined } from 'lucide-react';
import type React from 'react';

import { useTRPC } from '@/lib/trpc';

import { money } from '../accounts/__helpers';

const Overview: React.FC = () => {
  const month = dayjs().startOf('month');
  const trpc = useTRPC();

  const { data, error } = useQuery(
    trpc.billing.overview.queryOptions({
      previous: month.subtract(1, 'month').toDate(),
      from: month.toDate(),
      until: month.add(1, 'month').toDate(),
    }),
  );

  const stats = data?.data;

  if (error) return <p role="alert">Could not load monthly totals.</p>;

  return (
    <div className="grid gap-4 py-3 sm:flex sm:gap-10 sm:divide-x">
      {(['revenue', 'profit'] as const).map((key) => {
        const Icon = key === 'revenue' ? Banknote : ChartNoAxesCombined;
        const value = stats?.current[key];
        const previous = stats?.previous[key];
        const delta = Number(value) - Number(previous);

        return (
          <div key={key} className="flex gap-3 sm:pr-10">
            <span className="grid size-10 place-items-center rounded-full bg-slate-50 text-slate-500">
              <Icon size={20} />
            </span>
            <div>
              <p className="text-sm text-slate-500">
                {key === 'revenue' ? 'Revenue' : 'Gross profit'} this month
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-2">
                <strong className="text-2xl tracking-tight">
                  {value == null ? '—' : money(value, true)}
                </strong>
                {value === null && (
                  <span className="text-xs text-slate-500">
                    Missing direct costs
                  </span>
                )}
                {value != null && previous != null && (
                  <span
                    className={
                      delta < 0
                        ? 'text-xs text-rose-700'
                        : 'text-xs text-emerald-700'
                    }
                  >
                    {delta > 0 ? '+' : ''}
                    {money(delta, true)} vs last month
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Overview;
