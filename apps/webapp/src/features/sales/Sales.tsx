import type { SalesInput } from '@repo/schemas';
import { Button, DateRangePicker, type DateRange } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Plus } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import Paginate from '@/components/Paginate';
import SearchInput from '@/components/SearchInput';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

import BillDrawer from './BillDrawer';
import ExportSales from './ExportSales';
import IssueBill from './IssueBill';
import Overview from './Overview';
import SaleRow from './SaleRow';
import SortSales from './SortSales';

const Sales: React.FC = () => {
  const trpc = useTRPC();
  const [received, setReceived] = useState(false);
  const [input, setInput] = useState('');
  const search = useDebouncedValue(input.trim(), 300);
  const [range, setRange] = useState<DateRange>();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });

  const [order, setOrder] = useState<Pick<SalesInput, 'sort' | 'direction'>>({
    sort: 'date',
    direction: 'desc',
  });

  const [panel, setPanel] = useState<number | 'issue'>();
  const first = () => setPagination((prev) => ({ ...prev, current: 1 }));

  const filters = {
    received,
    search,
    ...order,
    from: range?.from,
    until: range?.from
      ? dayjs(range.to ?? range.from)
          .startOf('day')
          .add(1, 'day')
          .toDate()
      : undefined,
  };

  const query = useQuery(
    trpc.billing.list.queryOptions({
      ...filters,
      page: pagination.current,
      perPage: pagination.pageSize,
    }),
  );

  if (
    query.error?.data?.code === 'FORBIDDEN' ||
    query.error?.data?.code === 'UNAUTHORIZED'
  )
    return (
      <div role="alert" className="p-10 text-center">
        You need billing access to view sales.
      </div>
    );
  const result = query.data;

  const close = () => setPanel(undefined);

  const sortBy = (sort: SalesInput['sort']) => {
    setOrder({
      sort,
      direction:
        sort === order.sort && order.direction === 'asc' ? 'desc' : 'asc',
    });
    first();
  };

  return (
    <main className="min-w-0 space-y-5 p-4 text-[#233248] sm:p-6">
      <Overview />
      <div className="flex gap-3 border-b">
        {['Bill', 'Payment received'].map((title, index) => (
          <button
            type="button"
            key={title}
            aria-pressed={received === Boolean(index)}
            onClick={() => {
              setReceived(Boolean(index));
              first();
            }}
            className="cursor-pointer border-b-2 border-transparent px-3 py-3 text-sm font-medium text-slate-500 aria-pressed:border-primary aria-pressed:text-primary"
          >
            {title}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          aria-label="Search sales"
          placeholder="Search name or reservation ID"
          value={input}
          maxLength={200}
          className="sm:mr-auto sm:max-w-xs"
          onChange={(event) => {
            setInput(event.target.value);
            first();
          }}
        />
        <DateRangePicker
          aria-label="Filter dates"
          className="sm:w-auto"
          placeholder="All dates"
          value={range}
          onChange={(value) => {
            setRange(value);
            first();
          }}
        />
        {range?.from && (
          <button
            type="button"
            className="cursor-pointer text-sm text-primary"
            onClick={() => {
              setRange(undefined);
              first();
            }}
          >
            Clear dates
          </button>
        )}
        <ExportSales filters={filters} count={result?.count ?? 0} />
        {result?.canCreate && (
          <Button
            className="gap-2"
            variant="primary"
            onClick={() => setPanel('issue')}
          >
            <Plus size={16} />
            Issue bill
          </Button>
        )}
      </div>
      <section aria-label={received ? 'Payments received' : 'Bills'}>
        <SortSales order={order} received={received} sortBy={sortBy} />{' '}
        {query.isPending && (
          <p className="py-10 text-center" role="status">
            Loading sales…
          </p>
        )}
        {query.error && (
          <div role="alert" className="py-10 text-center">
            Could not load sales.{' '}
            <Button variant="outline" onClick={() => query.refetch()}>
              Retry
            </Button>
          </div>
        )}
        {result?.count === 0 && (
          <p className="my-4 rounded-xl border border-dashed py-10 text-center text-sm text-slate-500">
            {received ? 'No payments received.' : 'No bills found.'}
          </p>
        )}
        {result?.data.map((row) => (
          <SaleRow
            key={row.reservationId}
            row={row}
            open={setPanel}
            canUpdate={result.canUpdate}
          />
        ))}
      </section>
      {!!result?.count && (
        <Paginate
          listCount={result.count}
          pagination={{ state: pagination, setState: setPagination }}
        />
      )}
      {panel === 'issue' && <IssueBill close={close} issued={setPanel} />}
      {panel !== undefined && panel !== 'issue' && (
        <BillDrawer billId={panel} close={close} />
      )}
    </main>
  );
};

export default Sales;
