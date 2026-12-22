import type { SalesInput } from '@repo/schemas';
import { ChevronDown, ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

import { columns, grid } from './__helpers';

type Props = {
  order: Pick<SalesInput, 'sort' | 'direction'>;
  received: boolean;
  sortBy: (sort: SalesInput['sort']) => void;
};

const SortSales: React.FC<Props> = ({ order, received, sortBy }) => {
  const sortKeys = Object.keys(columns) as SalesInput['sort'][];

  const label = (key: SalesInput['sort']) =>
    received && key === 'date' ? 'Latest payment' : columns[key];

  return (
    <>
      <div
        className={cn(
          grid,
          'rounded-lg bg-slate-50 py-3 text-[11px] font-medium text-slate-600 max-lg:hidden',
        )}
      >
        {sortKeys.map((key) => {
          const Icon =
            order.sort !== key
              ? ArrowUpDown
              : order.direction === 'asc'
                ? ArrowUp
                : ArrowDown;

          return (
            <button
              key={key}
              type="button"
              onClick={() => sortBy(key)}
              className="flex cursor-pointer items-center gap-1 text-left uppercase hover:text-primary"
            >
              {label(key)}
              <Icon size={12} />
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-end gap-2 text-sm lg:hidden">
        Sort by
        <div className="relative">
          <select
            className="appearance-none rounded-md border bg-white py-2 pl-3 pr-9"
            aria-label="Sort by"
            value={order.sort}
            onChange={(event) =>
              sortBy(event.target.value as SalesInput['sort'])
            }
          >
            {sortKeys.map((key) => (
              <option key={key} value={key}>
                {label(key)}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
          />
        </div>
        <button
          className="grid size-9 place-items-center rounded-md border"
          aria-label="Reverse sort"
          type="button"
          onClick={() => sortBy(order.sort)}
        >
          {order.direction === 'asc' ? (
            <ArrowUp size={18} />
          ) : (
            <ArrowDown size={18} />
          )}
        </button>
      </div>
    </>
  );
};

export default SortSales;
