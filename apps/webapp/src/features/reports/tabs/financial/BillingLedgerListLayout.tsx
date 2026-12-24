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
  BILL_STATUS_STYLES,
  BILL_TYPE_LABELS,
  formatReportMoney,
  formatShortDate,
  lookupText,
} from '../../__helpers';
import type { ReportQueryRange } from '../../__types';
import ReportEmptyState from '../../components/ReportEmptyState';
import ReportErrorState from '../../components/ReportErrorState';

type Props = {
  queryInput: ReportQueryRange;
  search: string;
  status?: 'PAID' | 'UNPAID';
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  hasFilters: boolean;
  onClearFilters: () => void;
};

const BillingLedgerListLayout: React.FC<Props> = ({
  queryInput,
  search,
  status,
  pagination,
  setPagination,
  hasFilters,
  onClearFilters,
}) => {
  const trpc = useTRPC();

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getFinancialLedger.queryOptions({
      ...queryInput,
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
        message="Could not load billing ledger records."
        onRetry={() => refetch()}
      />
    );
  }

  if (rows.length === 0) {
    return (
      <ReportEmptyState
        title="No bills match this filter"
        description={
          hasFilters
            ? 'Reset search or status filters to inspect all bills in range.'
            : 'No bills were issued or settled in the selected period.'
        }
        actionLabel={hasFilters ? 'Clear filters' : undefined}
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
                Bill #
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Date
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Patient
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Type
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Method / Account
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Amount
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-medium tabular-nums">
                  <Link
                    to="/bills/$billId"
                    params={{ billId: String(row.id) }}
                    className="text-primary hover:underline"
                  >
                    #{row.id}
                  </Link>
                </TableCell>
                <TableCell className="whitespace-nowrap text-xs text-slate-700">
                  {formatShortDate(row.date)}
                </TableCell>
                <TableCell>
                  <p className="font-medium text-slate-900">
                    {row.patientName}
                  </p>
                  <p className="text-xs text-slate-600">{row.doctorName}</p>
                </TableCell>
                <TableCell className="text-slate-700">
                  {lookupText(BILL_TYPE_LABELS, row.billType)}
                </TableCell>
                <TableCell>
                  <p className="text-slate-900">{row.paymentMethod}</p>
                  <p className="text-xs text-slate-600">{row.accountName}</p>
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums text-slate-900">
                  {formatReportMoney(row.amount, true)}
                </TableCell>
                <TableCell>
                  <span
                    className={cn(
                      'inline-flex rounded-md border px-2 py-0.5 text-xs font-medium',
                      lookupText(
                        BILL_STATUS_STYLES,
                        row.status,
                        'bg-slate-100 text-slate-700 border-slate-200',
                      ),
                    )}
                  >
                    {row.status === 'PAID' ? 'Paid' : 'Unpaid'}
                  </span>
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

export default BillingLedgerListLayout;
