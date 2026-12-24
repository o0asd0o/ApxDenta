'use client';

import type {
  PurchaseEquipmentCategory,
  PurchasePaymentFilter,
} from '@repo/schemas';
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
  EQUIPMENT_CATEGORY_OPTIONS,
  PAYMENT_FILTER_LABELS,
} from '../__helpers';
import type { EquipmentFilterState, PurchaseVendorOption } from '../__types';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  vendors: PurchaseVendorOption[];
  applyFilters: (filters: EquipmentFilterState) => void;
  defaultFilters: EquipmentFilterState;
};

const FilterEquipmentDialog: React.FC<Props> = ({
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

  const [categoryIn, setCategoryIn] = useState<PurchaseEquipmentCategory[]>(
    defaultFilters.categoryIn ?? [],
  );

  useEffect(() => {
    if (open) {
      setVendorId(defaultFilters.vendorId);
      setPaymentState(defaultFilters.paymentState);
      setCategoryIn(defaultFilters.categoryIn ?? []);
    }
  }, [open, defaultFilters]);

  const handleApply = () => {
    applyFilters({
      ...defaultFilters,
      vendorId,
      paymentState,
      categoryIn: categoryIn.length > 0 ? categoryIn : undefined,
    });
    setOpen(false);
  };

  const handleReset = () => {
    setVendorId(undefined);
    setPaymentState('ALL');
    setCategoryIn([]);
    applyFilters({ paymentState: 'ALL' });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Filter Equipment Purchases</DialogTitle>
          <DialogDescription>
            Filter purchased clinic equipment by vendor, payment state, and
            category.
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
            <Label className="text-xs">Equipment category</Label>
            <div className="grid gap-2">
              {EQUIPMENT_CATEGORY_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`equip-category-${option.value}`}
                  className="flex items-center gap-2 text-sm text-gray-900"
                >
                  <Checkbox
                    id={`equip-category-${option.value}`}
                    checked={categoryIn.includes(option.value)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setCategoryIn((prev) => [...prev, option.value]);
                      } else {
                        setCategoryIn((prev) =>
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

export default FilterEquipmentDialog;
