import { useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import type { OrderLine } from './order-line';

type VendorOption = {
  id: string;
};

type Params = {
  vendorOptions?: VendorOption[];
  onPrefillItem: (line: OrderLine) => void;
  onPrefillVendor: (vendorId: string) => void;
};

export const usePrefillStockOrder = ({
  vendorOptions,
  onPrefillItem,
  onPrefillVendor,
}: Params) => {
  const trpc = useTRPC();

  const stockId = useSearch({
    strict: false,
    select: (search) => search.stockId,
  });

  const appliedItemRef = useRef<string | null>(null);
  const appliedVendorRef = useRef<string | null>(null);
  const erroredStockRef = useRef<string | null>(null);
  const onPrefillItemRef = useRef(onPrefillItem);
  const onPrefillVendorRef = useRef(onPrefillVendor);

  onPrefillItemRef.current = onPrefillItem;
  onPrefillVendorRef.current = onPrefillVendor;

  const stockQuery = useQuery({
    ...trpc.stocks.getStock.queryOptions({ id: stockId ?? '' }),
    enabled: Boolean(stockId),
    retry: false,
  });

  const stock = stockQuery.data?.data;

  useEffect(() => {
    if (!stockId || !stock || appliedItemRef.current === stockId) return;

    appliedItemRef.current = stockId;
    onPrefillItemRef.current({
      id: stock.id,
      stockId: stock.id,
      stockName: stock.name,
      sku: stock.sku,
      category: stock.category,
      unit: stock.unit || undefined,
      quantity: 1,
      unitCost: stock.unitPrice,
      imageUrl: stock.file?.url ?? null,
    });
  }, [stock, stockId]);

  useEffect(() => {
    if (
      !stockId ||
      !stock ||
      vendorOptions === undefined ||
      appliedVendorRef.current === stockId
    ) {
      return;
    }

    appliedVendorRef.current = stockId;
    const availableVendorIds = new Set(vendorOptions.map((v) => v.id));

    const candidates = [
      stock.preferredVendorId,
      stock.vendors[0]?.id,
      vendorOptions[0]?.id,
    ];

    const resolvedVendorId = candidates.find(
      (candidate): candidate is string =>
        candidate != null && availableVendorIds.has(candidate),
    );

    if (resolvedVendorId) {
      onPrefillVendorRef.current(resolvedVendorId);
    }
  }, [stock, stockId, vendorOptions]);

  useEffect(() => {
    if (
      !stockId ||
      !stockQuery.isError ||
      erroredStockRef.current === stockId
    ) {
      return;
    }

    erroredStockRef.current = stockId;
    toast.error('Unable to load the selected stock product.');
  }, [stockId, stockQuery.isError]);

  return {
    isPrefilling: Boolean(stockId) && stockQuery.isLoading,
  };
};
