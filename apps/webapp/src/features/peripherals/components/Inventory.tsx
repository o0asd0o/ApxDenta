import FilterButton from '@/components/FilterButton';
import type { PaginationState } from '@/components/__types';
import { Input, Separator } from '@repo/ui/components';
import type { SortingState } from '@tanstack/react-table';
import { debounce } from 'lodash';
import { Boxes, Search } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { PeripheralActionsProvider } from '../__common/context/PeripheralActionsProvider';
import ArchiveInventoryPeripheral from '../archive/ArchiveInventoryPeripheral';
import ArchiveMultipleInventoryPeripherals from '../archive/ArchiveMultipleInventoryPeripherals';
import FilterInventoryDialog from '../components/FilterInventoryDialog';
import InventoryListLayout from '../components/InventoryListLayout';
import InventorySummaryMetrics from '../components/InventorySummaryMetrics';
import ViewInventoryPeripheralSheet from '../view/ViewInventoryPeripheralSheet';
import type { PeripheralInventoryFilterType } from '../__types';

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
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-sm bg-accent text-accent-foreground">
              <Boxes className="size-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Peripheral Inventory
              </span>
              <span className="text-sm text-foreground">
                Track peripheral products, their units, and assigned sets.
              </span>
            </div>
          </div>
          <div className="lg:ml-auto flex items-center gap-2">
            <div className="relative w-full lg:w-[400px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                placeholder="Search peripherals by name, SKU, category, or invoice"
                className="pl-9"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setSearchInput(e.target.value);
                  handleSearchChange(e.target.value);
                }}
                type="search"
              />
            </div>
            <FilterButton
              onClick={() => setFilterOpen(true)}
              hasFilters={Object.entries(filters).some(
                ([key, value]) =>
                  key !== 'search' && value !== undefined && value !== '',
              )}
            />
            <Separator
              orientation="vertical"
              className="mx-1 hidden lg:block"
              style={{ height: '30px', width: '1px' }}
            />
            <a
              href="/peripherals/inventory/new"
              onClick={() => {
                setFilters({});
                setSearchInput('');
                setPagination({ ...pagination, current: 1 });
              }}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              New Peripheral
            </a>
          </div>
        </div>

        <InventorySummaryMetrics filters={filters} pagination={pagination} />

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
