'use client';

import { useTRPC } from '@/lib/trpc';
import type { StockCategory, StockStatus } from '@repo/schemas';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { STOCK_CATEGORY_OPTIONS, STOCK_STATUS_OPTIONS } from '../__helpers';
import type { StockListFilterType } from '../__types';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  applyFilters: (filters: StockListFilterType) => void;
  defaultFilters: StockListFilterType;
};

const FilterStocksDialog: React.FC<Props> = ({
  open,
  setOpen,
  applyFilters,
  defaultFilters,
}) => {
  const trpc = useTRPC();
  const { data } = useQuery({
    ...trpc.stocks.getStockVendors.queryOptions({ search: '' }),
    enabled: open,
  });
  const [vendorId, setVendorId] = useState(defaultFilters.vendorId);
  const [categoryIn, setCategoryIn] = useState<StockCategory[]>(
    defaultFilters.categoryIn ?? [],
  );
  const [statusIn, setStatusIn] = useState<StockStatus[]>(
    defaultFilters.statusIn ?? [],
  );

  useEffect(() => {
    if (open) {
      setVendorId(defaultFilters.vendorId);
      setCategoryIn(defaultFilters.categoryIn ?? []);
      setStatusIn(defaultFilters.statusIn ?? []);
    }
  }, [open, defaultFilters]);

  const handleApply = () => {
    applyFilters({
      ...defaultFilters,
      vendorId,
      categoryIn: categoryIn.length > 0 ? categoryIn : undefined,
      statusIn: statusIn.length > 0 ? statusIn : undefined,
    });
    setOpen(false);
  };

  const handleReset = () => {
    setVendorId(undefined);
    setCategoryIn([]);
    setStatusIn([]);
    applyFilters({});
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Filter Stocks</DialogTitle>
          <DialogDescription>
            Narrow down the stock inventory by category and status.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Select
            value={vendorId ?? 'all'}
            onValueChange={(v) => setVendorId(v === 'all' ? undefined : v)}
          >
            <SelectTrigger aria-label="Vendor">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All vendors</SelectItem>
              {data?.data.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="space-y-3">
            <span className="text-sm font-medium">Category</span>
            <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto">
              {STOCK_CATEGORY_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`category-${option.value}`}
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    id={`category-${option.value}`}
                    checked={categoryIn.includes(option.value)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setCategoryIn((prev) => [...prev, option.value]);
                      } else {
                        setCategoryIn((prev) =>
                          prev.filter((v) => v !== option.value),
                        );
                      }
                    }}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <span className="text-sm font-medium">Status</span>
            <div className="flex flex-wrap gap-2">
              {STOCK_STATUS_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`status-${option.value}`}
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    id={`status-${option.value}`}
                    checked={statusIn.includes(option.value)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setStatusIn((prev) => [...prev, option.value]);
                      } else {
                        setStatusIn((prev) =>
                          prev.filter((v) => v !== option.value),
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
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button onClick={handleApply}>Apply Filters</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FilterStocksDialog;
