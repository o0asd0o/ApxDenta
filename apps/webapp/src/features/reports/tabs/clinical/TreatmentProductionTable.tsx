import type React from 'react';
import { useEffect, useState } from 'react';

import type { PaginationState } from '@/components/__types';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import type { ReportQueryRange } from '../../__types';
import ReportTableCard from '../../components/ReportTableCard';
import { useReportMobile } from '../../components/use-report-mobile';
import TreatmentProductionInfiniteLayout from './TreatmentProductionInfiniteLayout';
import TreatmentProductionListLayout from './TreatmentProductionListLayout';

type Props = {
  queryInput: ReportQueryRange;
};

const CATEGORY_OPTIONS = [
  { value: 'ALL', label: 'All categories' },
  { value: 'MEDICAL_SERVICE', label: 'Medical' },
  { value: 'COSMETIC_SERVICE', label: 'Cosmetic' },
];

const TreatmentProductionTable: React.FC<Props> = ({ queryInput }) => {
  const isMobile = useReportMobile();
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), 300);
  const [category, setCategory] = useState('ALL');

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  useEffect(() => {
    setPagination((prev) =>
      prev.current === 1 ? prev : { ...prev, current: 1 },
    );
  }, [search, category, queryInput.from, queryInput.until]);

  const categoryFilter =
    category === 'MEDICAL_SERVICE' || category === 'COSMETIC_SERVICE'
      ? category
      : undefined;

  const hasFilters = Boolean(search) || category !== 'ALL';

  const handleClearFilters = () => {
    setSearchInput('');
    setCategory('ALL');
  };

  return (
    <ReportTableCard
      title="Treatment production & case acceptance"
      subtitle="Procedure volume, completion rate, treatment plan acceptance, and patient ratings"
      searchLabel="Search treatments"
      searchPlaceholder="Search treatment"
      search={searchInput}
      onSearchChange={setSearchInput}
      filterLabel="Filter treatment category"
      filterValue={category}
      filterOptions={CATEGORY_OPTIONS}
      onFilterChange={setCategory}
    >
      {isMobile ? (
        <TreatmentProductionInfiniteLayout
          queryInput={queryInput}
          search={search}
          category={categoryFilter}
          hasFilters={hasFilters}
          onClearFilters={handleClearFilters}
        />
      ) : (
        <TreatmentProductionListLayout
          queryInput={queryInput}
          search={search}
          category={categoryFilter}
          pagination={pagination}
          setPagination={setPagination}
          hasFilters={hasFilters}
          onClearFilters={handleClearFilters}
        />
      )}
    </ReportTableCard>
  );
};

export default TreatmentProductionTable;
