import {
  Skeleton,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components';
import { cn } from '@repo/ui/lib/utils';
import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import type { PaginationState } from '@/components/__types';
import Paginate from '@/components/Paginate';
import { useTRPC } from '@/lib/trpc';

import type { ReportQueryRange } from '../../__types';
import ReportEmptyState from '../../components/ReportEmptyState';
import ReportErrorState from '../../components/ReportErrorState';
import PatientRegistryRow from './PatientRegistryRow';

type PatientFilter = 'ALL' | 'RECALL' | 'ALERTS' | 'ACTIVE' | 'NEW';

const HEADERS = [
  ['Patient', ''],
  ['Status', ''],
  ['Visits', 'text-right'],
  ['Last Visit', ''],
  ['Latest BP', ''],
  ['Medical Flags', ''],
  ['Recall', ''],
] as const;

type Props = {
  queryInput: ReportQueryRange;
  search: string;
  filter: PatientFilter;
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  hasFilters: boolean;
  onClearFilters: () => void;
};

const PatientRegistryListLayout: React.FC<Props> = ({
  queryInput,
  search,
  filter,
  pagination,
  setPagination,
  hasFilters,
  onClearFilters,
}) => {
  const trpc = useTRPC();

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getPatientsRegistry.queryOptions({
      ...queryInput,
      search: search || undefined,
      filter,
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
        message="Could not load patient registry records."
        onRetry={() => refetch()}
      />
    );
  }

  if (rows.length === 0) {
    return (
      <ReportEmptyState
        title="No patients match this view"
        description={
          hasFilters
            ? 'Adjust your search or registry filter to view all patients.'
            : 'No patients have been registered yet.'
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
              {HEADERS.map(([label, align]) => (
                <TableHead
                  key={label}
                  className={cn(
                    'text-xs font-semibold uppercase text-slate-600',
                    align,
                  )}
                >
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((patient) => (
              <PatientRegistryRow key={patient.id} patient={patient} />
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

export default PatientRegistryListLayout;
