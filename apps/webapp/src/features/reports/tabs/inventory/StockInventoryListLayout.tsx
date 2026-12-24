import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components';
import { cn } from '@repo/ui/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import type { PaginationState } from '@/components/__types';
import Paginate from '@/components/Paginate';
import { useTRPC } from '@/lib/trpc';

import {
  formatEnumLabel,
  formatReportMoney,
  lookupText,
  STOCK_STATUS_LABELS,
  STOCK_STATUS_STYLES,
} from '../../__helpers';
import ReportEmptyState from '../../components/ReportEmptyState';
import ReportErrorState from '../../components/ReportErrorState';

type Props = {
  search: string;
  status?: 'ALERTS' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  hasFilters: boolean;
  onClearFilters: () => void;
};

const StockInventoryListLayout: React.FC<Props> = ({
  search,
  status,
  pagination,
  setPagination,
  hasFilters,
  onClearFilters,
}) => {
  const trpc = useTRPC();

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getInventoryStocks.queryOptions({
      search: search || undefined,
      status,
      page: pagination.current,
      perPage: pagination.pageSize,
    }),
  );

  const rows = data?.data ?? [];
  const totalCount = data?.count ?? 0;

  if (isPending) {
    return (
      <div className="space-y-2.5">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <ReportErrorState
        message="Could not load clinical stock records."
        onRetry={() => refetch()}
      />
    );
  }

  if (rows.length === 0) {
    const isAlertsOnly = status === 'ALERTS' && !search;

    return (
      <ReportEmptyState
        title={
          isAlertsOnly
            ? 'All stock levels are healthy'
            : 'No stock items match this filter'
        }
        description={
          isAlertsOnly
            ? 'No clinical supplies are currently low or out of stock.'
            : hasFilters
              ? 'Clear the search or status filter to inspect all clinical stock.'
              : 'No stock products have been recorded yet.'
        }
        actionLabel={
          isAlertsOnly
            ? 'Show all stocks'
            : hasFilters
              ? 'Clear filters'
              : undefined
        }
        onAction={hasFilters ? onClearFilters : undefined}
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Item / SKU
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Category
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Status
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Qty
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Unit Price
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Total Value
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <p className="font-medium text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-600">{item.sku}</p>
                </TableCell>
                <TableCell className="text-xs text-slate-700">
                  {formatEnumLabel(item.category)}
                </TableCell>
                <TableCell>
                  <span
                    className={cn(
                      'inline-flex rounded-md border px-2 py-0.5 text-xs font-medium',
                      lookupText(
                        STOCK_STATUS_STYLES,
                        item.status,
                        'bg-slate-100 text-slate-700 border-slate-200',
                      ),
                    )}
                  >
                    {lookupText(STOCK_STATUS_LABELS, item.status)}
                  </span>
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-900">
                  {item.quantity} {item.unit ?? ''}
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-700">
                  {formatReportMoney(item.unitPrice, true)}
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums text-slate-900">
                  {formatReportMoney(item.totalValue, true)}
                </TableCell>
                <TableCell className="text-right">
                  {item.status !== 'IN_STOCK' ? (
                    <Link
                      to="/stocks/orders/new"
                      search={{ stockId: item.id }}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Order
                    </Link>
                  ) : (
                    <span className="text-xs text-slate-600">Healthy</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Paginate
        listCount={totalCount}
        pagination={{ state: pagination, setState: setPagination }}
        className="mt-4 border-t border-gray-100 pt-3"
      />
    </>
  );
};

export default StockInventoryListLayout;
