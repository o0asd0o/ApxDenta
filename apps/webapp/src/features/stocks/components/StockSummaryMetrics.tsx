import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import CompactValue from '@/components/CompactValue';
import { AssetSummary } from '@/components/inventory/AssetSummary';
import { useTRPC } from '@/lib/trpc';

const StockSummaryMetrics: React.FC = () => {
  const trpc = useTRPC();

  const { data, isLoading, isError } = useQuery(
    trpc.stocks.getStockMetrics.queryOptions({}),
  );

  const metrics = data?.data;

  return (
    <AssetSummary
      value={
        <CompactValue
          value={metrics?.totalInventoryValue ?? 0}
          format="currency"
        />
      }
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
