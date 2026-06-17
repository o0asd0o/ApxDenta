import FilterButton from '@/components/FilterButton';
import type { PaginationState } from '@/components/__types';
import { Input } from '@repo/ui/components';
import type { SortingState } from '@tanstack/react-table';
import { debounce } from 'lodash';
import { Plus, Search } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { PeripheralActionsProvider } from '../__common/context/PeripheralActionsProvider';
import type { PeripheralInventoryFilterType } from '../__types';
import ArchiveInventoryPeripheral from '../archive/ArchiveInventoryPeripheral';
import ArchiveMultipleInventoryPeripherals from '../archive/ArchiveMultipleInventoryPeripherals';
import FilterInventoryDialog from '../components/FilterInventoryDialog';
import InventoryListLayout from '../components/InventoryListLayout';
import InventorySummaryMetrics from '../components/InventorySummaryMetrics';
import ViewInventoryPeripheralSheet from '../view/ViewInventoryPeripheralSheet';

const Inventory: React.FC = () => {
  const [filterOpen, setFilterOpen] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });
  const [filters, setFilters] = useState<PeripheralInventoryFilterType>({});
  const [searchInput, setSearchInput] = useState<string>('');
  const [sorting, setSorting] = useState<SortingState>([]);

  const handleSearchChange = useCallback(
    debounce((value: string) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, current: 1 }));
    }, 300),
    [],
  );

  return (
    <PeripheralActionsProvider>
      <ViewInventoryPeripheralSheet />
      <ArchiveInventoryPeripheral />
      <ArchiveMultipleInventoryPeripherals />

      <div className="flex flex-col gap-5">
        <InventorySummaryMetrics filters={filters} />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:w-[300px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchInput}
              placeholder="Search peripherals by name, SKU, category, or invoice"
              className="h-9 rounded-full border-slate-200 bg-slate-50/80 pl-9 text-xs shadow-none placeholder:text-slate-400 focus-visible:ring-blue-100"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setSearchInput(e.target.value);
                handleSearchChange(e.target.value);
              }}
              type="search"
            />
          </div>
          <div className="flex items-center gap-3 lg:ml-auto">
            <FilterButton
              onClick={() => setFilterOpen(true)}
              hasFilters={Object.entries(filters).some(
                ([key, value]) =>
                  key !== 'search' && value !== undefined && value !== '',
              )}
            />
            <a
              href="/peripherals/inventory/new"
              onClick={() => {
                setFilters({});
                setSearchInput('');
                setPagination({ ...pagination, current: 1 });
              }}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus className="size-3.5" />
              Add Peripherals
            </a>
          </div>
        </div>

        <InventoryListLayout
          filters={filters}
          pagination={pagination}
          sorting={sorting}
          setSorting={setSorting}
          setPagination={setPagination}
        />

        <FilterInventoryDialog
          open={filterOpen}
          setOpen={setFilterOpen}
          applyFilters={(next) => {
            setFilters(next);
            setPagination((prev) => ({ ...prev, current: 1 }));
          }}
          defaultFilters={filters}
        />
      </div>
    </PeripheralActionsProvider>
  );
};

export default Inventory;
