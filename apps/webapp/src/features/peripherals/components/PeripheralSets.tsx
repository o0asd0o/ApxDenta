import { Button } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type { SortingState } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';

import type { PaginationState } from '@/components/__types';
import CompactValue from '@/components/CompactValue';
import { AssetSummary } from '@/components/inventory/AssetSummary';
import { InventoryToolbar } from '@/components/inventory/InventoryToolbar';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

import { PeripheralActionsProvider } from '../__common/context/PeripheralActionsProvider';
import ArchiveMultiplePeripheralSets from '../archive/ArchiveMultiplePeripheralSets';
import ArchivePeripheralSet from '../archive/ArchivePeripheralSet';
import ViewPeripheralSetSheet from '../view/ViewPeripheralSetSheet';
import { FilterPeripheralSetsDialog } from './FilterPeripheralSetsDialog';
import PeripheralSetListLayout from './PeripheralSetListLayout';
import { PeripheralsTabShell } from './PeripheralsTabShell';

const PeripheralSets: React.FC = () => {
  const trpc = useTRPC();

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  const [input, setInput] = useState('');
  const search = useDebouncedValue(input.trim(), 300);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [hasUnits, setHasUnits] = useState<boolean>();
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewId, setViewId] = useState<string>();
  const sort = sorting[0];

  const { data, isLoading, isError } = useQuery(
    trpc.peripherals.getManagedPeripheralSets.queryOptions({
      search,
      hasUnits,
      page: pagination.current,
      perPage: pagination.pageSize,
      orderBy: sort
        ? {
            field: sort.id === 'createdAt' ? 'createdAt' : 'name',
            direction: sort.desc ? 'desc' : 'asc',
          }
        : undefined,
    }),
  );

  const count = data?.count ?? 0;
  const withUnits = data?.summary?.withUnits ?? 0;
  const rows = data?.data ?? [];
  const firstPage = () => setPagination((prev) => ({ ...prev, current: 1 }));
  useEffect(() => {
    if (!data) return;
    const lastPage = Math.max(1, Math.ceil(data.count / pagination.pageSize));

    if (pagination.current > lastPage)
      setPagination((prev) => ({ ...prev, current: lastPage }));
  }, [data, pagination.current, pagination.pageSize]);

  return (
    <PeripheralActionsProvider>
      <ArchivePeripheralSet rows={rows} />
      <ArchiveMultiplePeripheralSets rows={rows} />
      {viewId && (
        <ViewPeripheralSetSheet
          id={viewId}
          onClose={() => setViewId(undefined)}
        />
      )}
      <PeripheralsTabShell
        summary={
          <AssetSummary
            kind="sets"
            value={<CompactValue value={data?.summary?.units ?? 0} />}
            count={count}
            loading={isLoading}
            error={isError}
            segments={[
              { label: 'With units', count: withUnits, color: 'bg-[#10c4c5]' },
              {
                label: 'Without units',
                count: count - withUnits,
                color: 'bg-[#a4aabb]',
              },
            ]}
          />
        }
      >
        <InventoryToolbar
          value={input}
          placeholder="Search set name or description"
          onSearch={(value) => {
            setInput(value);
            firstPage();
          }}
          hasFilters={hasUnits !== undefined}
          onFilter={() => setFilterOpen(true)}
        >
          <Button asChild>
            <Link to="/peripherals/peripheral-sets/new" resetScroll={false}>
              <Plus className="mr-1.5 size-4" />
              Add Peripheral Set
            </Link>
          </Button>
        </InventoryToolbar>
        <PeripheralSetListLayout
          key={rows.map((row) => row.id).join(',')}
          rows={rows}
          count={count}
          loading={isLoading}
          error={isError}
          pagination={pagination}
          setPagination={setPagination}
          sorting={sorting}
          setSorting={(next) => {
            setSorting(next);
            firstPage();
          }}
          onShowView={setViewId}
        />
        {filterOpen && (
          <FilterPeripheralSetsDialog
            hasUnits={hasUnits}
            onClose={() => setFilterOpen(false)}
            onApply={(next) => {
              setHasUnits(next);
              firstPage();
              setFilterOpen(false);
            }}
          />
        )}
      </PeripheralsTabShell>
    </PeripheralActionsProvider>
  );
};

export default PeripheralSets;
