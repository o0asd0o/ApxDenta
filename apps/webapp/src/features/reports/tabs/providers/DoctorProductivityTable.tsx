import type React from 'react';
import { useEffect, useState } from 'react';

import type { PaginationState } from '@/components/__types';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import type { ReportQueryRange } from '../../__types';
import ReportTableCard from '../../components/ReportTableCard';
import { useReportMobile } from '../../components/use-report-mobile';
import DoctorProductivityInfiniteLayout from './DoctorProductivityInfiniteLayout';
import DoctorProductivityListLayout from './DoctorProductivityListLayout';

type Props = {
  queryInput: ReportQueryRange;
  canLinkStaff?: boolean;
};

const DoctorProductivityTable: React.FC<Props> = ({
  queryInput,
  canLinkStaff = true,
}) => {
  const isMobile = useReportMobile();
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), 300);

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  useEffect(() => {
    setPagination((prev) =>
      prev.current === 1 ? prev : { ...prev, current: 1 },
    );
  }, [search, queryInput.from, queryInput.until]);

  const hasFilters = Boolean(search);

  return (
    <ReportTableCard
      title="Doctor productivity breakdown"
      subtitle="Chair hours, completed appointments, checkups, and treatment acceptance"
      searchLabel="Search doctors"
      searchPlaceholder="Search doctor or specialty"
      search={searchInput}
      onSearchChange={setSearchInput}
    >
      {isMobile ? (
        <DoctorProductivityInfiniteLayout
          queryInput={queryInput}
          search={search}
          canLinkStaff={canLinkStaff}
          hasFilters={hasFilters}
          onClearFilters={() => setSearchInput('')}
        />
      ) : (
        <DoctorProductivityListLayout
          queryInput={queryInput}
          search={search}
          canLinkStaff={canLinkStaff}
          pagination={pagination}
          setPagination={setPagination}
          hasFilters={hasFilters}
          onClearFilters={() => setSearchInput('')}
        />
      )}
    </ReportTableCard>
  );
};

export default DoctorProductivityTable;
