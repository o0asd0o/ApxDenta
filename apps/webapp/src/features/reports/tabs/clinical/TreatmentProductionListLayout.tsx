import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Star } from 'lucide-react';
import type React from 'react';

import type { PaginationState } from '@/components/__types';
import Paginate from '@/components/Paginate';
import { useViewer } from '@/hooks/use-viewer';
import { useTRPC } from '@/lib/trpc';

import {
  formatPercentValue,
  formatReportMoney,
  lookupText,
  TREATMENT_CATEGORY_LABELS,
} from '../../__helpers';
import type { ReportQueryRange } from '../../__types';
import ReportEmptyState from '../../components/ReportEmptyState';
import ReportErrorState from '../../components/ReportErrorState';

type Props = {
  queryInput: ReportQueryRange;
  search: string;
  category?: 'MEDICAL_SERVICE' | 'COSMETIC_SERVICE';
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  hasFilters: boolean;
  onClearFilters: () => void;
};

const TreatmentProductionListLayout: React.FC<Props> = ({
  queryInput,
  search,
  category,
  pagination,
  setPagination,
  hasFilters,
  onClearFilters,
}) => {
  const trpc = useTRPC();
  const viewer = useViewer();

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getClinicalTreatments.queryOptions({
      ...queryInput,
      search: search || undefined,
      category,
      page: pagination.current,
      perPage: pagination.pageSize,
    }),
  );

  const rows = data?.data ?? [];
  const totalCount = data?.count ?? 0;

  const canViewFinance =
    Boolean(data?.canViewFinance) && viewer?.role !== 'doctor';

  if (isPending) {
    return (
      <div className="space-y-2.5">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <ReportErrorState
        message="Could not load treatment production records."
        onRetry={() => refetch()}
      />
    );
  }

  if (rows.length === 0) {
    return (
      <ReportEmptyState
        title="No matching treatment production records"
        description={
          hasFilters
            ? 'Clear the search or category filter to view all booked treatments.'
            : 'No treatments were booked during the selected date range.'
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
                Treatment
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Category
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Visits
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Completed
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Acceptance
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Rating
              </TableHead>
              {canViewFinance && (
                <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                  Billed
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-medium text-slate-900">
                  <Link
                    to="/treatments/$treatmentId"
                    params={{ treatmentId: row.id }}
                    className="hover:text-primary hover:underline"
                  >
                    {row.name}
                  </Link>
                </TableCell>
                <TableCell className="text-slate-600">
                  {lookupText(TREATMENT_CATEGORY_LABELS, row.category)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-900">
                  {row.totalVisits.toLocaleString()}
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-700">
                  {row.completedVisits} (
                  {formatPercentValue(row.completionRate)})
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-700">
                  {row.proposedServices > 0
                    ? `${row.approvedServices}/${row.proposedServices} (${formatPercentValue(row.acceptanceRate)})`
                    : 'N/A'}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {row.averageRating !== null ? (
                    <span className="inline-flex items-center justify-end gap-1 text-slate-900">
                      <Star
                        className="size-3.5 fill-amber-400 text-amber-500"
                        aria-hidden="true"
                      />
                      {row.averageRating.toFixed(1)}
                    </span>
                  ) : (
                    <span className="text-slate-600">N/A</span>
                  )}
                </TableCell>
                {canViewFinance && (
                  <TableCell className="text-right font-medium tabular-nums text-slate-900">
                    {formatReportMoney(row.billedTotal ?? 0, true)}
                  </TableCell>
                )}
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

export default TreatmentProductionListLayout;
