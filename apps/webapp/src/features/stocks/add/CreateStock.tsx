'use client';

import {
  type StockCategory,
  type StockStatus,
  createStockSchema,
} from '@repo/schemas';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import React, { type FormEvent, useState } from 'react';
import { toast } from 'sonner';

import { AssetUpload } from '@/components/inventory/AssetUpload';
import { PageFormActions } from '@/components/PageFormActions';
import { useTRPC } from '@/lib/trpc';

import CreateStockDetails from './CreateStockDetails';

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

  const handleSubmit = (e: FormEvent) => {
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

  const handleQuantityChange = (next: number) => {
    setQuantity(next);

    if (!next) setStatus('OUT_OF_STOCK');
    else if (!quantity) setStatus('IN_STOCK');
  };

  const handleToggleVendor = (vendorId: string, checked: boolean) => {
    if (checked) {
      setVendorIds((prev) => [...prev, vendorId]);
    } else {
      setVendorIds((prev) => prev.filter((id) => id !== vendorId));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto grid w-full max-w-[1008px] grid-cols-[minmax(0,1fr)] gap-8 px-6 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] md:grid-cols-[10rem_minmax(0,1fr)] md:pb-8 lg:gap-x-12"
    >
      <h1 className="text-xl font-semibold md:col-[1/-1] md:row-start-1 md:self-center">
        New Product
      </h1>
      <AssetUpload
        onChange={setFileId}
        onUploading={setUploading}
        disabled={isSubmitting}
      />
      <CreateStockDetails
        name={name}
        category={category}
        sku={sku}
        quantity={quantity}
        status={status}
        unit={unit}
        unitPrice={unitPrice}
        errors={errors}
        vendors={vendors}
        vendorIds={vendorIds}
        onNameChange={setName}
        onCategoryChange={setCategory}
        onSkuChange={setSku}
        onQuantityChange={handleQuantityChange}
        onStatusChange={setStatus}
        onUnitChange={setUnit}
        onUnitPriceChange={setUnitPrice}
        onToggleVendor={handleToggleVendor}
      />
      <PageFormActions
        className="col-[1/-1] row-start-4 md:row-start-1"
        cancel={{ asChild: true, children: <Link to="/stocks">Cancel</Link> }}
        submit={{ disabled: uploading, isLoading: isSubmitting }}
      />
    </form>
  );
};

export default CreateStock;
