import { Button } from '@repo/ui/components';
import { ListFilter, Tag, Workflow } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  PERIPHERAL_CATEGORY_OPTIONS,
  PERIPHERAL_UNIT_LIFECYCLE_OPTIONS,
} from '../__helpers';
import type { PeripheralInventoryFilterType } from '../__types';
import MultiSelect from '@/components/MultiSelect';
import type {
  PeripheralCategory,
  PeripheralUnitLifecycleStatus,
} from '@repo/domain/db';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  applyFilters: (filters: PeripheralInventoryFilterType) => void;
  defaultFilters: PeripheralInventoryFilterType;
};

const categoryOptions = PERIPHERAL_CATEGORY_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}));

const statusOptions = PERIPHERAL_UNIT_LIFECYCLE_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}));

const FilterInventoryDialog: React.FC<Props> = ({
  open,
  setOpen,
  applyFilters,
  defaultFilters,
}) => {
  const [filters, setFilters] =
    useState<PeripheralInventoryFilterType>(defaultFilters);

  useEffect(() => {
    if (open) {
      setFilters(defaultFilters);
    }
  }, [open, defaultFilters]);

  const selectedCategoryValues = filters.category
    ? [filters.category]
    : [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader className="mb-3">
          <DialogTitle className="flex items-center gap-2">
            <ListFilter className="size-4" />
            Filter Inventory
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-6">
          <div>
            <label
              htmlFor="category"
              className="flex text-[13px] items-center font-semibold text-gray-600 uppercase mb-3 gap-1.5"
            >
              <Tag className="size-4" />
              <span>Category</span>
            </label>
            <MultiSelect
              items={categoryOptions}
              selectedKeys={selectedCategoryValues}
              onSelect={(value) => {
                setFilters((prev) => ({
                  ...prev,
                  category: value as PeripheralCategory,
                }));
              }}
              onUnselect={() => {
                setFilters((prev) => {
                  const next = { ...prev };
                  delete next.category;
                  return next;
                });
              }}
            />
          </div>
          <div>
            <label
              htmlFor="status"
              className="flex text-[13px] items-center font-semibold text-gray-600 uppercase mb-3 gap-1.5"
            >
              <Workflow className="size-4" />
              <span>Unit lifecycle status</span>
            </label>
            <MultiSelect
              items={statusOptions}
              selectedKeys={filters.statusIn ?? []}
              onSelect={(value) => {
                setFilters((prev) => {
                  const next = new Set(prev.statusIn ?? []);
                  next.add(value as PeripheralUnitLifecycleStatus);
                  return { ...prev, statusIn: Array.from(next) };
                });
              }}
              onUnselect={(value) => {
                setFilters((prev) => ({
                  ...prev,
                  statusIn: (prev.statusIn ?? []).filter(
                    (s) => s !== value,
                  ),
                }));
              }}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={() => {
              applyFilters(filters);
              setOpen(false);
            }}
          >
            Apply Filters
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setFilters({});
              applyFilters({});
              setOpen(false);
            }}
          >
            Reset
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FilterInventoryDialog;
