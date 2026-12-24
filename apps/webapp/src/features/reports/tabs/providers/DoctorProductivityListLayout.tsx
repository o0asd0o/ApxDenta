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
import type React from 'react';

import type { PaginationState } from '@/components/__types';
import Paginate from '@/components/Paginate';
import { useTRPC } from '@/lib/trpc';

import {
  EMPLOYMENT_TYPE_LABELS,
  formatPercentValue,
  formatReportMoney,
  lookupText,
} from '../../__helpers';
import type { ReportQueryRange } from '../../__types';
import ReportEmptyState from '../../components/ReportEmptyState';
import ReportErrorState from '../../components/ReportErrorState';

type Props = {
  queryInput: ReportQueryRange;
  search: string;
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  hasFilters: boolean;
  onClearFilters: () => void;
};

const DoctorProductivityListLayout: React.FC<Props> = ({
  queryInput,
  search,
  pagination,
  setPagination,
  hasFilters,
  onClearFilters,
}) => {
  const trpc = useTRPC();

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getProviderDoctors.queryOptions({
      ...queryInput,
      search: search || undefined,
      page: pagination.current,
      perPage: pagination.pageSize,
    }),
  );

  const rows = data?.data ?? [];
  const totalCount = data?.count ?? 0;
  const canViewFinance = data?.canViewFinance ?? false;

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
        message="Could not load doctor productivity records."
        onRetry={() => refetch()}
      />
    );
  }

  if (rows.length === 0) {
    return (
      <ReportEmptyState
        title="No matching doctors"
        description={
          hasFilters
            ? 'Clear the search query to see all providers.'
            : 'No doctor profiles exist in this organization.'
        }
        actionLabel={hasFilters ? 'Clear search' : undefined}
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
                Doctor
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase text-slate-600">
                Specialty
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Visits
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Completion
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Chair Hours
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Checkups
              </TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                Acceptance
              </TableHead>
              {canViewFinance && (
                <>
                  <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                    Billed / Hr
                  </TableHead>
                  <TableHead className="text-right text-xs font-semibold uppercase text-slate-600">
                    Billed
                  </TableHead>
                </>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell>
                  <Link
                    to="/staff-list/$staffId"
                    params={{ staffId: doc.id }}
                    className="font-medium text-slate-900 hover:text-primary hover:underline"
                  >
                    {doc.name}
                  </Link>
                  <p className="text-xs text-slate-600">
                    {lookupText(EMPLOYMENT_TYPE_LABELS, doc.employmentType)}
                  </p>
                </TableCell>
                <TableCell className="text-slate-700">
                  {doc.specialty}
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-900">
                  {doc.totalVisits}
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-700">
                  {doc.completedVisits} (
                  {formatPercentValue(doc.completionRate)})
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-900">
                  {doc.chairHours.toFixed(1)}h
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-700">
                  {doc.checkupsCount}
                </TableCell>
                <TableCell className="text-right tabular-nums text-slate-700">
                  {doc.proposedServices > 0
                    ? formatPercentValue(doc.acceptanceRate)
                    : 'N/A'}
                </TableCell>
                {canViewFinance && (
                  <>
                    <TableCell className="text-right tabular-nums text-slate-700">
                      {doc.billedPerChairHour !== null
                        ? formatReportMoney(doc.billedPerChairHour, true)
                        : 'N/A'}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums text-slate-900">
                      {formatReportMoney(doc.billedTotal ?? 0, true)}
                    </TableCell>
                  </>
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

export default DoctorProductivityListLayout;
