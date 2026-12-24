import type React from 'react';
import { useEffect, useState } from 'react';

import type { PaginationState } from '@/components/__types';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import type { ReportQueryRange } from '../../__types';
import ReportTableCard from '../../components/ReportTableCard';
import { useReportMobile } from '../../components/use-report-mobile';
import BillingLedgerInfiniteLayout from './BillingLedgerInfiniteLayout';
import BillingLedgerListLayout from './BillingLedgerListLayout';

type Props = {
  queryInput: ReportQueryRange;
};

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All bills' },
  { value: 'PAID', label: 'Paid' },
  { value: 'UNPAID', label: 'Unpaid' },
];

const BillingLedgerTable: React.FC<Props> = ({ queryInput }) => {
  const isMobile = useReportMobile();
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), 300);
  const [status, setStatus] = useState('ALL');

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  useEffect(() => {
    setPagination((prev) =>
      prev.current === 1 ? prev : { ...prev, current: 1 },
    );
  }, [search, status, queryInput.from, queryInput.until]);

  const statusFilter =
    status === 'PAID' || status === 'UNPAID' ? status : undefined;

  const hasFilters = Boolean(search) || status !== 'ALL';

  const handleClearFilters = () => {
    setSearchInput('');
    setStatus('ALL');
  };

  return (
    <ReportTableCard
      title="Billing & collections ledger"
      subtitle="Individual patient bills settled or issued within the reporting period"
      searchLabel="Search billing ledger"
      searchPlaceholder="Search bill, patient, doctor"
      search={searchInput}
      onSearchChange={setSearchInput}
      filterLabel="Filter bill status"
      filterValue={status}
      filterOptions={STATUS_OPTIONS}
      onFilterChange={setStatus}
    >
      {isMobile ? (
        <BillingLedgerInfiniteLayout
          queryInput={queryInput}
          search={search}
          status={statusFilter}
          hasFilters={hasFilters}
          onClearFilters={handleClearFilters}
        />
      ) : (
        <BillingLedgerListLayout
          queryInput={queryInput}
          search={search}
          status={statusFilter}
          pagination={pagination}
          setPagination={setPagination}
          hasFilters={hasFilters}
          onClearFilters={handleClearFilters}
        />
      )}
    </ReportTableCard>
  );
};

export default BillingLedgerTable;
