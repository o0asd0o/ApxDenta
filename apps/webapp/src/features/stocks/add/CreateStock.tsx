'use client';

import { AssetUpload } from '@/components/inventory/AssetUpload';
import { useTRPC } from '@/lib/trpc';
import {
  type StockCategory,
  type StockStatus,
  createStockSchema,
} from '@repo/schemas';
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import React, { useState } from 'react';
import { toast } from 'sonner';
import {
  STOCK_CATEGORY_OPTIONS,
  STOCK_STATUS_OPTIONS,
  formatStockCurrency,
} from '../__helpers';
import { StockQuantityStepper } from '../components/StockQuantityStepper';

const CreateStock: React.FC = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [fileId, setFileId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<StockCategory | ''>('');
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<StockStatus | ''>('');
  const [unit, setUnit] = useState('');
  const [unitPrice, setUnitPrice] = useState(0);
  const [vendorIds, setVendorIds] = useState<string[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: vendorsData } = useQuery(
    trpc.stocks.getStockVendors.queryOptions({ search: '' }),
  );
  const vendors = vendorsData?.data ?? [];

  const createStockMutation = useMutation(
    trpc.stocks.createStock.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: trpc.stocks.getStocks.queryKey(),
          refetchType: 'all',
        });
        queryClient.invalidateQueries({
          queryKey: trpc.stocks.getStockMetrics.queryKey(),
          refetchType: 'all',
        });
        navigate({ to: '/stocks' });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  const isSubmitting = createStockMutation.isPending;
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || isSubmitting) return;
    setErrors({});

    const payload = {
      name,
      category: category as StockCategory,
      sku,
      quantity,
      status: status as StockStatus,
      unit: unit || undefined,
      unitPrice,
      vendorIds,
      fileId,
    };

    const result = createStockSchema.safeParse(payload);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const path = issue.path.join('.');
        fieldErrors[path] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    createStockMutation.mutate(result.data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto grid w-full max-w-[1008px] gap-8 px-6 py-8 md:grid-cols-[10rem_minmax(0,1fr)] lg:gap-x-12"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
        <h1 className="text-xl font-semibold">New Product</h1>
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost">
            <Link to="/stocks">Cancel</Link>
          </Button>
          <Button
            type="submit"
            className="min-w-24"
            disabled={uploading}
            isLoading={isSubmitting}
          >
            Save
          </Button>
        </div>
      </div>
      <AssetUpload
        onChange={setFileId}
        onUploading={setUploading}
        disabled={isSubmitting}
      />
      <div className="min-w-0 space-y-6 rounded-lg border p-6 [&_input]:border-border [&_button[role=combobox]]:w-full">
        <h2 className="font-semibold">Product Details</h2>
        <div className="grid gap-5 sm:grid-cols-2 [&>div:nth-last-child(-n+2)]:sm:col-span-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter stock item name"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select
              value={category}
              onValueChange={(v) => setCategory(v as StockCategory)}
            >
              <SelectTrigger id="category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {STOCK_CATEGORY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && (
              <p className="text-sm text-destructive">{errors.category}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sku">SKU *</Label>
            <Input
              id="sku"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="Enter SKU code"
            />
            {errors.sku && (
              <p className="text-sm text-destructive">{errors.sku}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Quantity *</Label>
            <div>
              <StockQuantityStepper
                value={quantity}
                min={0}
                onChange={(next) => {
                  setQuantity(next);
                  if (!next) setStatus('OUT_OF_STOCK');
                  else if (!quantity) setStatus('IN_STOCK');
                }}
                unitLabel={unit || undefined}
              />
            </div>
            {errors.quantity && (
              <p className="text-sm text-destructive">{errors.quantity}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status *</Label>
            <Select
              value={status}
              onValueChange={(v) => setStatus(v as StockStatus)}
            >
              <SelectTrigger id="status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {STOCK_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                onChange={(e) => setUnit(e.target.value)}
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
                onChange={(e) => setUnitPrice(Number(e.target.value))}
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
              {vendors.map(
                (vendor: {
                  id: string;
                  name: string;
                  shortName: string | null;
                }) => (
                  <label
                    key={vendor.id}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={vendorIds.includes(vendor.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setVendorIds((prev) => [...prev, vendor.id]);
                        } else {
                          setVendorIds((prev) =>
                            prev.filter((id) => id !== vendor.id),
                          );
                        }
                      }}
                      className="rounded"
                    />
                    {vendor.shortName || vendor.name}
                  </label>
                ),
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-between border-t pt-5 font-semibold">
          <span>Asset value</span>
          {formatStockCurrency(quantity * unitPrice)}
        </div>
      </div>
    </form>
  );
};
export default CreateStock;
