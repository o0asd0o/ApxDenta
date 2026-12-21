import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import { AssetSummary } from '@/components/inventory/AssetSummary';
import { useTRPC } from '@/lib/trpc';

import { formatWholeStockCurrency } from '../__helpers';

const StockSummaryMetrics: React.FC = () => {
  const trpc = useTRPC();

  const { data, isLoading, isError } = useQuery(
    trpc.stocks.getStockMetrics.queryOptions({}),
  );

  const metrics = data?.data;

  return (
    <AssetSummary
      value={formatWholeStockCurrency(metrics?.totalInventoryValue ?? 0)}
      count={metrics?.totalStocks ?? 0}
      loading={isLoading}
      error={isError}
      segments={[
        {
          label: 'In stock',
          count: metrics?.inStockCount ?? 0,
          color: 'bg-[#10c4c5]',
        },
        {
          label: 'Low stock',
          count: metrics?.lowStockCount ?? 0,
          color: 'bg-[#ee9c30]',
        },
        {
          label: 'Out of stock',
          count: metrics?.outOfStockCount ?? 0,
          color: 'bg-[#e36769]',
        },
      ]}
    />
  );
};

export default StockSummaryMetrics;
