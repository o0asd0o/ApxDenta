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
  Separator,
} from '@repo/ui/components';
import { useTRPC } from '@/lib/trpc';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { ClipboardList, Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import {
  createStockOrderSchema,
  type StockCategory,
} from '@repo/schemas';
import {
  STOCK_CATEGORY_OPTIONS,
  formatStockCurrency,
  calculateStockOrderLineTotal,
  calculateStockOrderTotals,
} from '../../__helpers';
import { StockQuantityStepper } from '../../components/StockQuantityStepper';

interface OrderItemForm {
  id: string;
  stockId?: string;
  stockName: string;
  sku: string;
  category: StockCategory | '';
  unit: string;
  quantity: number;
  unitCost: number;
}

const createLocalId = () => Math.random().toString(36).slice(2, 9);

const emptyItem = (): OrderItemForm => ({
  id: createLocalId(),
  stockName: '',
  sku: '',
  category: '',
  unit: '',
  quantity: 1,
  unitCost: 0,
});

const CreateStockOrder: React.FC = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [vendorId, setVendorId] = useState('');
  const [note, setNote] = useState('');
  const [items, setItems] = useState<OrderItemForm[]>([emptyItem()]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: vendorsData } = useQuery(
    trpc.stocks.getStockVendors.queryOptions({ search: '' }),
  );
  const vendors = vendorsData?.data ?? [];

  const { data: stocksData } = useQuery(
    trpc.stocks.getStocks.queryOptions({
      perPage: 100,
      page: 1,
      excludeTotalCount: true,
    }),
  );
  const stocks = stocksData?.data ?? [];

  const addItem = () => {
    setItems((prev) => [...prev, emptyItem()]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  };

  const updateItem = (id: string, field: keyof OrderItemForm, value: string | number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const fillFromStock = (itemId: string, stockId: string) => {
    const stock = stocks.find((s: { id: string }) => s.id === stockId);
    if (stock) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                stockId: stock.id,
                stockName: stock.name,
                sku: stock.sku,
                category: stock.category,
                unit: stock.unit || '',
              }
            : item,
        ),
      );
    }
  };

  const totals = calculateStockOrderTotals(
    items.map((item) => ({
      quantity: item.quantity,
      unitCost: item.unitCost,
    })),
  );

  const createStockOrderMutation = useMutation(
    trpc.stocks.createStockOrder.mutationOptions({
      onSuccess: (data) => {
        queryClient.invalidateQueries({
          queryKey: trpc.stocks.getStockOrders.queryKey(),
        });
        if (data?.data?.id) {
          navigate({ to: `/stocks/orders/${data.data.id}` });
        } else {
          navigate({ to: '/stocks' });
        }
      },
      onError: (error) => {
        console.error('Error creating stock order:', error);
      },
    }),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const payload = {
      vendorId,
      note: note || undefined,
      items: items.map((item) => ({
        stockId: item.stockId || undefined,
        stockName: item.stockName,
        sku: item.sku,
        category: item.category as StockCategory,
        unit: item.unit || undefined,
        quantity: item.quantity,
        unitCost: item.unitCost,
      })),
    };

    const result = createStockOrderSchema.safeParse(payload);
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
      await createStockOrderMutation.mutateAsync(result.data);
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
              <BreadcrumbPage>New Order</BreadcrumbPage>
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
                New Stock Order
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                Create a purchase order for stock items. Select a vendor and add line items with quantities and costs.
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
            <ClipboardList className="size-5 text-primary" />
            Order Details
          </CardTitle>
          <CardDescription>
            Select a vendor and add items to the order.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="vendor">Vendor *</Label>
                <Select value={vendorId} onValueChange={setVendorId}>
                  <SelectTrigger id="vendor">
                    <SelectValue placeholder="Select vendor" />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map((vendor: { id: string; name: string; shortName: string | null }) => (
                      <SelectItem key={vendor.id} value={vendor.id}>
                        {vendor.shortName || vendor.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.vendorId && <p className="text-sm text-destructive">{errors.vendorId}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">Notes</Label>
                <Input
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Order notes (optional)"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">Order Items</h3>
                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                  <Plus className="size-4 mr-1" />
                  Add Item
                </Button>
              </div>

              {items.map((item, index) => (
                <Card key={item.id} className="border-dashed">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Item {index + 1}
                      </span>
                      {items.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="space-y-1">
                        <Label className="text-xs">Stock Item</Label>
                        <Select
                          value={item.stockId || ''}
                          onValueChange={(v) => fillFromStock(item.id, v)}
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue placeholder="Select or type" />
                          </SelectTrigger>
                          <SelectContent>
                            {stocks.map((s: { id: string; name: string; sku: string }) => (
                              <SelectItem key={s.id} value={s.id}>
                                {s.name} (SKU: {s.sku})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Item Name *</Label>
                        <Input
                          value={item.stockName}
                          onChange={(e) => updateItem(item.id, 'stockName', e.target.value)}
                          placeholder="Item name"
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">SKU *</Label>
                        <Input
                          value={item.sku}
                          onChange={(e) => updateItem(item.id, 'sku', e.target.value)}
                          placeholder="SKU code"
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Category *</Label>
                        <Select
                          value={item.category}
                          onValueChange={(v) => updateItem(item.id, 'category', v)}
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue placeholder="Category" />
                          </SelectTrigger>
                          <SelectContent>
                            {STOCK_CATEGORY_OPTIONS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Quantity *</Label>
                        <StockQuantityStepper
                          value={item.quantity}
                          min={1}
                          onChange={(v) => updateItem(item.id, 'quantity', v)}
                          unitLabel={item.unit || undefined}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Unit Cost *</Label>
                        <Input
                          type="number"
                          min={0}
                          step={0.01}
                          value={item.unitCost}
                          onChange={(e) => updateItem(item.id, 'unitCost', Number(e.target.value))}
                          placeholder="0.00"
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Unit</Label>
                        <Input
                          value={item.unit}
                          onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                          placeholder="e.g., pcs, ml"
                          className="h-9"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end text-sm font-medium text-foreground">
                      Line Total: {formatStockCurrency(calculateStockOrderLineTotal(item))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Separator />

            <div className="flex justify-end">
              <div className="rounded-2xl border bg-white p-5 shadow-sm min-w-[250px]">
                <h3 className="text-sm font-semibold text-foreground mb-3">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Total Items</span>
                    <span className="text-foreground">{totals.totalItems}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Total Quantity</span>
                    <span className="text-foreground">{totals.totalQuantity}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-foreground">
                    <span>Subtotal</span>
                    <span>{formatStockCurrency(totals.subtotal)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button asChild variant="secondary">
                <Link to="/stocks">Cancel</Link>
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                Create Order
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateStockOrder;