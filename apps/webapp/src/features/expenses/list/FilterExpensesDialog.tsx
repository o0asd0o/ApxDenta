'use client';

import type { ExpenseStatus } from '@repo/schemas';
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
} from '@repo/ui/components';
import { Building2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { SelectField } from '@/components/SelectField';

import { EXPENSE_STATUS_OPTIONS } from '../__helpers';
import type {
  ExpenseCategoryOption,
  ExpenseFilterState,
  ExpenseVendorOption,
} from '../__types';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  categories: ExpenseCategoryOption[];
  vendors: ExpenseVendorOption[];
  applyFilters: (filters: ExpenseFilterState) => void;
  defaultFilters: ExpenseFilterState;
};

const FilterExpensesDialog: React.FC<Props> = ({
  open,
  setOpen,
  categories,
  vendors,
  applyFilters,
  defaultFilters,
}) => {
  const [vendorId, setVendorId] = useState(defaultFilters.vendorId);

  const [categoryIdIn, setCategoryIdIn] = useState<string[]>(
    defaultFilters.categoryIdIn ?? [],
  );

  const [statusIn, setStatusIn] = useState<ExpenseStatus[]>(
    defaultFilters.statusIn ?? [],
  );

  useEffect(() => {
    if (open) {
      setVendorId(defaultFilters.vendorId);
      setCategoryIdIn(defaultFilters.categoryIdIn ?? []);
      setStatusIn(defaultFilters.statusIn ?? []);
    }
  }, [open, defaultFilters]);

  const handleApply = () => {
    applyFilters({
      ...defaultFilters,
      vendorId,
      categoryIdIn: categoryIdIn.length > 0 ? categoryIdIn : undefined,
      statusIn: statusIn.length > 0 ? statusIn : undefined,
    });
    setOpen(false);
  };

  const handleReset = () => {
    setVendorId(undefined);
    setCategoryIdIn([]);
    setStatusIn([]);
    applyFilters({});
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Filter Expenses</DialogTitle>
          <DialogDescription>
            Narrow down operating expenses by vendor, category, and payment
            status.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="space-y-2">
            <Label className="text-xs">Payee / Vendor</Label>
            <SelectField
              aria-label="Payee or Vendor"
              value={vendorId ?? 'all'}
              onValueChange={(value) =>
                setVendorId(value === 'all' ? undefined : value)
              }
              icon={<Building2 className="size-4 text-gray-600" />}
              options={[
                { value: 'all', label: 'All vendors' },
                ...vendors.map((vendor) => ({
                  value: vendor.id,
                  label: vendor.name,
                })),
              ]}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Category</Label>
            <div className="grid max-h-[200px] grid-cols-2 gap-2 overflow-y-auto">
              {categories.map((category) => (
                <label
                  key={category.id}
                  htmlFor={`expense-category-${category.id}`}
                  className="flex items-center gap-2 text-sm text-gray-900"
                >
                  <Checkbox
                    id={`expense-category-${category.id}`}
                    checked={categoryIdIn.includes(category.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setCategoryIdIn((prev) => [...prev, category.id]);
                      } else {
                        setCategoryIdIn((prev) =>
                          prev.filter((value) => value !== category.id),
                        );
                      }
                    }}
                  />
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="truncate">{category.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Status</Label>
            <div className="flex flex-wrap gap-3">
              {EXPENSE_STATUS_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`expense-status-${option.value}`}
                  className="flex items-center gap-2 text-sm text-gray-900"
                >
                  <Checkbox
                    id={`expense-status-${option.value}`}
                    checked={statusIn.includes(option.value)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setStatusIn((prev) => [...prev, option.value]);
                      } else {
                        setStatusIn((prev) =>
                          prev.filter((value) => value !== option.value),
                        );
                      }
                    }}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="ghost"
            className="min-w-[100px]"
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            variant="primary"
            className="min-w-[120px]"
            onClick={handleApply}
          >
            Apply Filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FilterExpensesDialog;
