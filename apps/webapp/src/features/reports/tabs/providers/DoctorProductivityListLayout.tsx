import {
  Skeleton,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import type { PaginationState } from '@/components/__types';
import Paginate from '@/components/Paginate';
import { useViewer } from '@/hooks/use-viewer';
import { useTRPC } from '@/lib/trpc';

import type { ReportQueryRange } from '../../__types';
import ReportEmptyState from '../../components/ReportEmptyState';
import ReportErrorState from '../../components/ReportErrorState';
import DoctorProductivityRow from './DoctorProductivityRow';

type Props = {
  queryInput: ReportQueryRange;
  search: string;
  canLinkStaff?: boolean;
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  hasFilters: boolean;
  onClearFilters: () => void;
};

const DoctorProductivityListLayout: React.FC<Props> = ({
  queryInput,
  search,
  canLinkStaff = true,
  pagination,
  setPagination,
  hasFilters,
  onClearFilters,
}) => {
  const trpc = useTRPC();
  const viewer = useViewer();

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

  const canViewFinance =
    Boolean(data?.canViewFinance) && viewer?.role !== 'doctor';

  const showStaffLink = canLinkStaff && viewer?.role !== 'doctor';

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
              <DoctorProductivityRow
                key={doc.id}
                doctor={doc}
                canViewFinance={canViewFinance}
                showStaffLink={showStaffLink}
              />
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
