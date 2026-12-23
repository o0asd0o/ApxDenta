'use client';

import type { PurchasePaymentFilter, StockOrderStatus } from '@repo/schemas';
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
import { Building2, Wallet } from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';

import { SelectField } from '@/components/SelectField';

import {
  PAYMENT_FILTER_LABELS,
  STOCK_ORDER_STATUS_OPTIONS,
} from '../__helpers';
import type { PurchaseVendorOption, StockOrderFilterState } from '../__types';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  vendors: PurchaseVendorOption[];
  applyFilters: (filters: StockOrderFilterState) => void;
  defaultFilters: StockOrderFilterState;
};

const FilterStockOrdersDialog: React.FC<Props> = ({
  open,
  setOpen,
  vendors,
  applyFilters,
  defaultFilters,
}) => {
  const [vendorId, setVendorId] = useState(defaultFilters.vendorId);

  const [paymentState, setPaymentState] = useState<PurchasePaymentFilter>(
    defaultFilters.paymentState,
  );

  const [statusIn, setStatusIn] = useState<StockOrderStatus[]>(
    defaultFilters.statusIn ?? [],
  );

  useEffect(() => {
    if (open) {
      setVendorId(defaultFilters.vendorId);
      setPaymentState(defaultFilters.paymentState);
      setStatusIn(defaultFilters.statusIn ?? []);
    }
  }, [open, defaultFilters]);

  const handleApply = () => {
    applyFilters({
      ...defaultFilters,
      vendorId,
      paymentState,
      statusIn: statusIn.length > 0 ? statusIn : undefined,
    });
    setOpen(false);
  };

  const handleReset = () => {
    setVendorId(undefined);
    setPaymentState('ALL');
    setStatusIn([]);
    applyFilters({ paymentState: 'ALL' });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Filter Stock Orders</DialogTitle>
          <DialogDescription>
            Filter supply orders by vendor, payment state, and order status.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="space-y-2">
            <Label className="text-xs">Vendor</Label>
            <SelectField
              aria-label="Vendor"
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
            <Label className="text-xs">Payment status</Label>
            <SelectField
              aria-label="Payment status"
              value={paymentState}
              onValueChange={setPaymentState}
              icon={<Wallet className="size-4 text-gray-600" />}
              options={(['ALL', 'PAID', 'UNPAID'] as const).map((value) => ({
                value,
                label: PAYMENT_FILTER_LABELS[value],
              }))}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Order status</Label>
            <div className="flex flex-wrap gap-3">
              {STOCK_ORDER_STATUS_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`order-status-${option.value}`}
                  className="flex items-center gap-2 text-sm text-gray-900"
                >
                  <Checkbox
                    id={`order-status-${option.value}`}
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

export default FilterStockOrdersDialog;
