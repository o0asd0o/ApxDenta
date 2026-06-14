import type { PaginationState } from '@/components/__types';
import { Input, Separator } from '@repo/ui/components';
import type { SortingState } from '@tanstack/react-table';
import { debounce } from 'lodash';
import { Plug, Search } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { PeripheralActionsProvider } from '../__common/context/PeripheralActionsProvider';
import ArchivePeripheralSet from '../archive/ArchivePeripheralSet';
import ArchiveMultiplePeripheralSets from '../archive/ArchiveMultiplePeripheralSets';
import PeripheralSetListLayout from './PeripheralSetListLayout';
import type { PeripheralSetFilterType } from '../__set-types';

const PeripheralSets: React.FC = () => {
  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });
  const [filters, setFilters] = useState<PeripheralSetFilterType>({});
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
      <ArchivePeripheralSet />
      <ArchiveMultiplePeripheralSets />

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-sm bg-accent text-accent-foreground">
              <Plug className="size-4" />
            </span>
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Peripheral Sets
              </span>
              <span className="text-sm text-foreground">
                Manage bookable Peripheral Sets and their unit assignments.
              </span>
            </div>
          </div>
          <div className="lg:ml-auto flex items-center gap-2">
            <div className="relative w-full lg:w-[400px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                placeholder="Search sets by name"
                className="pl-9"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setSearchInput(e.target.value);
                  handleSearchChange(e.target.value);
                }}
                type="search"
              />
            </div>
            <Separator
              orientation="vertical"
              className="mx-1 hidden lg:block"
              style={{ height: '30px', width: '1px' }}
            />
            <a
              href="/peripherals/peripheral-sets/new"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              New Peripheral Set
            </a>
          </div>
        </div>

        <PeripheralSetListLayout
          filters={filters}
          pagination={pagination}
          sorting={sorting}
          setSorting={setSorting}
          setPagination={setPagination}
        />
      </div>
    </PeripheralActionsProvider>
  );
};

export default PeripheralSets;