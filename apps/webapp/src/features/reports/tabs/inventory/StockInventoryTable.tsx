import type React from 'react';
import { useEffect, useState } from 'react';

import type { PaginationState } from '@/components/__types';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import ReportTableCard from '../../components/ReportTableCard';
import { useReportMobile } from '../../components/use-report-mobile';
import StockInventoryInfiniteLayout from './StockInventoryInfiniteLayout';
import StockInventoryListLayout from './StockInventoryListLayout';

type StockStatusFilter =
  | 'ALERTS'
  | 'ALL'
  | 'OUT_OF_STOCK'
  | 'LOW_STOCK'
  | 'IN_STOCK';

const STATUS_OPTIONS = [
  { value: 'ALERTS', label: 'Reorder alerts' },
  { value: 'ALL', label: 'All stock statuses' },
  { value: 'OUT_OF_STOCK', label: 'Out of stock' },
  { value: 'LOW_STOCK', label: 'Low stock' },
  { value: 'IN_STOCK', label: 'In stock' },
];

const parseStatusFilter = (value: string): StockStatusFilter => {
  if (
    value === 'ALERTS' ||
    value === 'OUT_OF_STOCK' ||
    value === 'LOW_STOCK' ||
    value === 'IN_STOCK'
  ) {
    return value;
  }

  return 'ALL';
};

const StockInventoryTable: React.FC = () => {
  const isMobile = useReportMobile();
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), 300);
  const [status, setStatus] = useState<StockStatusFilter>('ALERTS');

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  useEffect(() => {
    setPagination((prev) =>
      prev.current === 1 ? prev : { ...prev, current: 1 },
    );
  }, [search, status]);

  const statusFilter = status === 'ALL' ? undefined : status;
  const hasFilters = Boolean(search) || status !== 'ALL';

  const handleShowAll = () => {
    setSearchInput('');
    setStatus('ALL');
  };

  return (
    <ReportTableCard
      title="Clinical stock reorder & status"
      subtitle="Actionable low and out-of-stock supplies by default; switch filter for full catalog"
      searchLabel="Search clinical stocks"
      searchPlaceholder="Search SKU, item, category"
      search={searchInput}
      onSearchChange={setSearchInput}
      filterLabel="Filter stock status"
      filterValue={status}
      filterOptions={STATUS_OPTIONS}
      onFilterChange={(value) => setStatus(parseStatusFilter(value))}
    >
      {isMobile ? (
        <StockInventoryInfiniteLayout
          search={search}
          status={statusFilter}
          hasFilters={hasFilters}
          onClearFilters={handleShowAll}
        />
      ) : (
        <StockInventoryListLayout
          search={search}
          status={statusFilter}
          pagination={pagination}
          setPagination={setPagination}
          hasFilters={hasFilters}
          onClearFilters={handleShowAll}
        />
      )}
    </ReportTableCard>
  );
};

export default StockInventoryTable;
