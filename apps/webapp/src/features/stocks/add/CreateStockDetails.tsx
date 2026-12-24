'use client';

import type { StockCategory, StockStatus } from '@repo/schemas';
import { Input, Label } from '@repo/ui/components';
import type React from 'react';

import NumberButtonInput from '@/components/NumberButtonInput';
import { SelectField } from '@/components/SelectField';

import {
  STOCK_CATEGORY_OPTIONS,
  STOCK_STATUS_OPTIONS,
  formatStockCurrency,
} from '../__helpers';

type Vendor = {
  id: string;
  name: string;
  shortName: string | null;
};

type Props = {
  name: string;
  category: StockCategory | '';
  sku: string;
  quantity: number;
  status: StockStatus | '';
  unit: string;
  unitPrice: number;
  errors: Record<string, string>;
  vendors: Vendor[];
  vendorIds: string[];
  onNameChange: (value: string) => void;
  onCategoryChange: (value: StockCategory) => void;
  onSkuChange: (value: string) => void;
  onQuantityChange: (value: number) => void;
  onStatusChange: (value: StockStatus) => void;
  onUnitChange: (value: string) => void;
  onUnitPriceChange: (value: number) => void;
  onToggleVendor: (vendorId: string, checked: boolean) => void;
};

const CreateStockDetails: React.FC<Props> = ({
  name,
  category,
  sku,
  quantity,
  status,
  unit,
  unitPrice,
  errors,
  vendors,
  vendorIds,
  onNameChange,
  onCategoryChange,
  onSkuChange,
  onQuantityChange,
  onStatusChange,
  onUnitChange,
  onUnitPriceChange,
  onToggleVendor,
}) => {
  return (
    <div className="min-w-0 space-y-6 rounded-lg border p-6 [&_input]:border-border">
      <h2 className="font-semibold">Product Details</h2>
      <div className="grid gap-5 sm:grid-cols-2 [&>div:nth-last-child(-n+2)]:sm:col-span-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Enter stock item name"
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <SelectField
            id="category"
            value={category}
            onValueChange={(v) => onCategoryChange(v as StockCategory)}
            placeholder="Select category"
            hasError={Boolean(errors.category)}
            options={STOCK_CATEGORY_OPTIONS}
          />
          {errors.category && (
            <p className="text-sm text-destructive">{errors.category}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="sku">SKU *</Label>
          <Input
            id="sku"
            value={sku}
            onChange={(e) => onSkuChange(e.target.value)}
            placeholder="Enter SKU code"
          />
          {errors.sku && (
            <p className="text-sm text-destructive">{errors.sku}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity *</Label>
          <NumberButtonInput
            id="quantity"
            value={quantity}
            min={0}
            hasError={Boolean(errors.quantity)}
            onChange={onQuantityChange}
            unitLabel={unit || undefined}
          />
          {errors.quantity && (
            <p className="text-sm text-destructive">{errors.quantity}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status *</Label>
          <SelectField
            id="status"
            value={status}
            onValueChange={(v) => onStatusChange(v as StockStatus)}
            placeholder="Select status"
            hasError={Boolean(errors.status)}
            options={STOCK_STATUS_OPTIONS}
          />
          {errors.status && (
            <p className="text-sm text-destructive">{errors.status}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="unit">Unit</Label>
            <Input
              id="unit"
              value={unit}
              onChange={(e) => onUnitChange(e.target.value)}
              placeholder="e.g., pcs, ml, mg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="unitPrice">Unit Price *</Label>
            <Input
              id="unitPrice"
              type="number"
              min={0}
              step={0.01}
              value={unitPrice}
              onChange={(e) => onUnitPriceChange(Number(e.target.value))}
              placeholder="0.00"
            />
            {errors.unitPrice && (
              <p className="text-sm text-destructive">{errors.unitPrice}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Vendors</Label>
          <div className="flex flex-wrap gap-2">
            {vendors.map((vendor) => (
              <label
                key={vendor.id}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={vendorIds.includes(vendor.id)}
                  onChange={(e) => onToggleVendor(vendor.id, e.target.checked)}
                  className="rounded"
                />
                {vendor.shortName || vendor.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between border-t pt-5 font-semibold">
        <span>Asset value</span>
        {formatStockCurrency(quantity * unitPrice)}
      </div>
    </div>
  );
};

export default CreateStockDetails;
