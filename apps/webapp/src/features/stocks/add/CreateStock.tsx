'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { useTRPC } from '@/lib/trpc';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { PackagePlus } from 'lucide-react';
import React, { useState } from 'react';
import { createStockSchema, type StockCategory, type StockStatus } from '@repo/schemas';
import { STOCK_CATEGORY_OPTIONS, STOCK_STATUS_OPTIONS, formatStockCategoryLabel, formatStockCurrency } from '../__helpers';
import { StockQuantityStepper } from '../components/StockQuantityStepper';
import { StockStatusBadge } from '../components/StockStatusBadge';

const CreateStock: React.FC = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<StockCategory | ''>('');
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<StockStatus | ''>('');
  const [unit, setUnit] = useState('');
  const [unitPrice, setUnitPrice] = useState(0);
  const [vendorIds, setVendorIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
        });
        queryClient.invalidateQueries({
          queryKey: trpc.stocks.getStockMetrics.queryKey(),
        });
        navigate({ to: '/stocks' });
      },
      onError: (error) => {
        console.error('Error creating stock:', error);
      },
    }),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      fileId: undefined,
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

    setIsSubmitting(true);
    try {
      await createStockMutation.mutateAsync(result.data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6 px-5 py-5 md:px-6 md:py-6">
      <div className="flex flex-col gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/stocks">Stocks</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Create Stock</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col gap-4 rounded-2xl border border-primary-100 bg-linear-to-r from-white via-primary-50/25 to-white p-6 shadow-sm lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="inline-flex rounded-full border border-primary-200 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
              Create route
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                Create Stock
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                Add a new stock item to your inventory. Fill in the details below to register the product.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="secondary">
              <Link to="/stocks">Cancel</Link>
            </Button>
          </div>
        </div>
      </div>

      <Card className="border-primary-100/80 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <PackagePlus className="size-5 text-primary" />
            Stock Details
          </CardTitle>
          <CardDescription>
            Enter the stock item information. All required fields must be filled.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter stock item name"
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as StockCategory)}>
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
                {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sku">SKU *</Label>
                <Input
                  id="sku"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="Enter SKU code"
                />
                {errors.sku && <p className="text-sm text-destructive">{errors.sku}</p>}
              </div>

              <div className="space-y-2">
                <Label>Quantity *</Label>
                <StockQuantityStepper
                  value={quantity}
                  min={1}
                  onChange={setQuantity}
                  unitLabel={unit || undefined}
                />
                {errors.quantity && <p className="text-sm text-destructive">{errors.quantity}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as StockStatus)}>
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
                {errors.status && <p className="text-sm text-destructive">{errors.status}</p>}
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
                  {errors.unitPrice && <p className="text-sm text-destructive">{errors.unitPrice}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Vendors</Label>
                <div className="flex flex-wrap gap-2">
                  {vendors.map((vendor: { id: string; name: string; shortName: string | null }) => (
                    <label key={vendor.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={vendorIds.includes(vendor.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setVendorIds((prev) => [...prev, vendor.id]);
                          } else {
                            setVendorIds((prev) => prev.filter((id) => id !== vendor.id));
                          }
                        }}
                        className="rounded"
                      />
                      {vendor.shortName || vendor.name}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-foreground">Summary</h3>
                <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Name</span>
                    <span className="text-foreground">{name || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Category</span>
                    <span className="text-foreground">
                      {category ? formatStockCategoryLabel(category) : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>SKU</span>
                    <span className="text-foreground">{sku || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Quantity</span>
                    <span className="text-foreground">{quantity} {unit || 'units'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status</span>
                    <span className="text-foreground">
                      {status ? <StockStatusBadge status={status} /> : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Unit Price</span>
                    <span className="text-foreground">{formatStockCurrency(unitPrice)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 font-medium text-foreground">
                    <span>Asset Value</span>
                    <span>{formatStockCurrency(quantity * unitPrice)}</span>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full" isLoading={isSubmitting}>
                Create Stock
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateStock;