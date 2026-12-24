import type React from 'react';
import { useEffect, useState } from 'react';

import type { PaginationState } from '@/components/__types';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import type { ReportQueryRange } from '../../__types';
import ReportTableCard from '../../components/ReportTableCard';
import { useReportMobile } from '../../components/use-report-mobile';
import PatientRegistryInfiniteLayout from './PatientRegistryInfiniteLayout';
import PatientRegistryListLayout from './PatientRegistryListLayout';

type PatientFilter = 'ALL' | 'RECALL' | 'ALERTS' | 'ACTIVE' | 'NEW';

type Props = {
  queryInput: ReportQueryRange;
};

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'All patients' },
  { value: 'RECALL', label: 'Recall due' },
  { value: 'ALERTS', label: 'Medical alerts' },
  { value: 'ACTIVE', label: 'Active status' },
  { value: 'NEW', label: 'New status' },
];

const parsePatientFilter = (value: string): PatientFilter => {
  if (
    value === 'RECALL' ||
    value === 'ALERTS' ||
    value === 'ACTIVE' ||
    value === 'NEW'
  ) {
    return value;
  }

  return 'ALL';
};

const PatientRegistryTable: React.FC<Props> = ({ queryInput }) => {
  const isMobile = useReportMobile();
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), 300);
  const [filter, setFilter] = useState<PatientFilter>('ALL');

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  useEffect(() => {
    setPagination((prev) =>
      prev.current === 1 ? prev : { ...prev, current: 1 },
    );
  }, [search, filter, queryInput.from, queryInput.until]);

  const hasFilters = Boolean(search) || filter !== 'ALL';

  const handleClearFilters = () => {
    setSearchInput('');
    setFilter('ALL');
  };

  return (
    <ReportTableCard
      title="Patient clinical & recall registry"
      subtitle="Latest vitals, documented risks, unfinished services, and follow-up readiness"
      searchLabel="Search patients"
      searchPlaceholder="Search patient name"
      search={searchInput}
      onSearchChange={setSearchInput}
      filterLabel="Filter patient registry"
      filterValue={filter}
      filterOptions={FILTER_OPTIONS}
      onFilterChange={(value) => setFilter(parsePatientFilter(value))}
    >
      {isMobile ? (
        <PatientRegistryInfiniteLayout
          queryInput={queryInput}
          search={search}
          filter={filter}
          hasFilters={hasFilters}
          onClearFilters={handleClearFilters}
        />
      ) : (
        <PatientRegistryListLayout
          queryInput={queryInput}
          search={search}
          filter={filter}
          pagination={pagination}
          setPagination={setPagination}
          hasFilters={hasFilters}
          onClearFilters={handleClearFilters}
        />
      )}
    </ReportTableCard>
  );
};

export default PatientRegistryTable;
