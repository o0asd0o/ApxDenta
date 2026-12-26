import { Input, Separator } from '@repo/ui/components';
import type { SortingState } from '@tanstack/react-table';
import { debounce } from 'lodash';
import { Stethoscope } from 'lucide-react';
import React, { useCallback, useState } from 'react';

import type { PaginationState } from '@/components/__types';
import FilterButton from '@/components/FilterButton';
import PillTabs from '@/components/PillTabs';
import useLayoutState from '@/hooks/use-layout-state';

import { TreatmentActionsProvider } from './__common/context/TreatmentActionsProvider';
import type { TreatmentFilterType, TreatmentScope } from './__types';
import ArchiveMultipleTreatment from './archive/ArchiveMultipleTreatment';
import ArchiveTreatment from './archive/ArchiveTreatment';
import FilterTreatmentDialog from './components/FilterTreatmentDialog';
import TotalTreatments from './components/TotalTreatments';
import TreatmentActions from './components/TreatmentActions';
import TreatmentCardLayout from './components/TreatmentCardLayout';
import TreatmentListLayout from './components/TreatmentListLayout';
import UpdateTreatment from './update/UpdateTreatment';

type Props = {
  status: 'ACTIVE' | 'INACTIVE';
  scope: TreatmentScope;
  showScopeToggle: boolean;
  onChangeScope: (scope: TreatmentScope) => void;
  canManage: boolean;
  canViewPricing: boolean;
};

const Treatments: React.FC<Props> = ({
  status,
  scope,
  showScopeToggle,
  onChangeScope,
  canManage,
  canViewPricing,
}) => {
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [searchInput, setSearchInput] = useState<string>('');
  const [filters, setFilters] = useState<TreatmentFilterType>({});

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  const [sorting, setSorting] = useState<SortingState>([]);

  const handleSearchChange = useCallback(
    debounce((value: string) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, current: 1 }));
    }, 300),
    [],
  );

  const [layoutTab, setLayoutTab] = useLayoutState();
  const assignedOnly = scope === 'assigned';

  const handleScopeChange = (nextScope: TreatmentScope) => {
    setPagination((prev) => ({ ...prev, current: 1 }));
    onChangeScope(nextScope);
  };

  const layoutProps = {
    status,
    filters,
    pagination,
    sorting,
    setSorting,
    setPagination,
    assignedOnly,
    canManage,
    canViewPricing,
  };

  const hasFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'search') return false;

    if (!canViewPricing && key === 'priceRange') return false;

    return value !== undefined && value !== '';
  });

  return (
    <div className="gap-5 flex flex-col">
      <div className="flex flex-col lg:flex-row gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="p-1.5 rounded-sm bg-accent">
              <Stethoscope className="size-4" />
            </span>
            <TotalTreatments
              treatmentStatus={status}
              assignedOnly={assignedOnly}
            />
            <span className="text-xs text-gray-400">Treatment(s)</span>
          </div>
          {showScopeToggle && (
            <PillTabs
              ariaLabel="Treatment catalog scope"
              className="max-sm:h-auto [&>button]:max-sm:min-h-11"
              selectedTab={scope}
              onChangeTab={handleScopeChange}
              defaultSelectedTab="assigned"
              tabs={[
                {
                  value: 'assigned',
                  label: <span className="px-2 text-xs">My Assigned</span>,
                },
                {
                  value: 'all',
                  label: <span className="px-2 text-xs">All Treatments</span>,
                },
              ]}
            />
          )}
          <TreatmentActions
            className="lg:hidden flex ml-auto"
            layoutTab={layoutTab}
            setLayoutTab={setLayoutTab}
            setPagination={setPagination}
            status={status}
            canManage={canManage}
          />
        </div>

        <div className="lg:ml-auto flex gap-2 items-center">
          <Input
            aria-label="Search treatments"
            value={searchInput}
            placeholder="Search treatment name"
            className="flex-1 w-full lg:w-[400px]!"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setSearchInput(e.target.value);
              handleSearchChange(e.target.value);
            }}
            type="search"
          />
          <FilterButton
            onClick={() => setFilterOpen(true)}
            hasFilters={hasFilters}
          />
          <Separator
            orientation="vertical"
            className="mx-1 hidden lg:block"
            style={{ height: '30px', width: '1px' }}
          />
          <TreatmentActions
            className="hidden lg:flex"
            layoutTab={layoutTab}
            setLayoutTab={setLayoutTab}
            setPagination={setPagination}
            status={status}
            canManage={canManage}
          />
        </div>
        <FilterTreatmentDialog
          applyFilters={(nextFilters) => {
            setFilters(
              canViewPricing
                ? nextFilters
                : { ...nextFilters, priceRange: undefined },
            );
            setPagination((prev) => ({ ...prev, current: 1 }));
          }}
          defaultFilters={filters}
          open={filterOpen}
          setOpen={setFilterOpen}
          canViewPricing={canViewPricing}
        />
      </div>
      <div>
        <TreatmentActionsProvider>
          {canManage && (
            <>
              <UpdateTreatment />
              <ArchiveTreatment />
              <ArchiveMultipleTreatment />
            </>
          )}
          {layoutTab === 'card' && <TreatmentCardLayout {...layoutProps} />}
          {layoutTab === 'list' && <TreatmentListLayout {...layoutProps} />}
        </TreatmentActionsProvider>
      </div>
    </div>
  );
};

export default Treatments;
