import { Button } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type { SortingState } from '@tanstack/react-table';
import { debounce } from 'lodash';
import { Plus } from 'lucide-react';
import type React from 'react';
import { useCallback, useState } from 'react';

import type { PaginationState } from '@/components/__types';
import { InventoryToolbar } from '@/components/inventory/InventoryToolbar';

import { PeripheralActionsProvider } from '../__common/context/PeripheralActionsProvider';
import type { PeripheralInventoryFilterType } from '../__types';
import ArchiveInventoryPeripheral from '../archive/ArchiveInventoryPeripheral';
import ArchiveMultipleInventoryPeripherals from '../archive/ArchiveMultipleInventoryPeripherals';
import FilterInventoryDialog from '../components/FilterInventoryDialog';
import InventoryListLayout from '../components/InventoryListLayout';
import InventorySummaryMetrics from '../components/InventorySummaryMetrics';
import ViewInventoryPeripheralSheet from '../view/ViewInventoryPeripheralSheet';
import { PeripheralsTabShell } from './PeripheralsTabShell';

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

      <PeripheralsTabShell
        summary={<InventorySummaryMetrics filters={filters} />}
      >
        <InventoryToolbar
          placeholder="Search name, SKU or invoice"
          value={searchInput}
          onSearch={(value) => {
            setSearchInput(value);
            handleSearchChange(value);
          }}
          hasFilters={!!(filters.category || filters.statusIn?.length)}
          onFilter={() => setFilterOpen(true)}
        >
          <Button asChild>
            <Link to="/peripherals/inventory/new">
              <Plus className="mr-1.5 size-4" />
              Add Peripherals
            </Link>
          </Button>
        </InventoryToolbar>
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
            setFilters({ ...next, search: searchInput });
            setPagination((prev) => ({ ...prev, current: 1 }));
          }}
          defaultFilters={filters}
        />
      </PeripheralsTabShell>
    </PeripheralActionsProvider>
  );
};

export default Inventory;
