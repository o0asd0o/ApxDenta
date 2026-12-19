import { AssetSummary } from '@/components/inventory/AssetSummary';
import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { formatAssetValue } from '../__helpers';
import type { PeripheralInventoryFilterType } from '../__types';

export default function InventorySummaryMetrics({
  filters,
}: { filters: PeripheralInventoryFilterType }) {
  const trpc = useTRPC();
  const { data, isLoading, isError } = useQuery(
    trpc.peripherals.getPeripheralProductSummary.queryOptions(filters),
  );
  const summary = data?.data;
  return (
    <AssetSummary
      value={formatAssetValue(summary?.totalAssetValue ?? 0)}
      count={summary?.productCount ?? 0}
      loading={isLoading}
      error={isError}
      segments={[
        {
          label: 'Used',
          count: summary?.usedProducts ?? 0,
          color: 'bg-[#10c4c5]',
        },
        {
          label: 'Not used',
          count: summary?.notUsedProducts ?? 0,
          color: 'bg-[#e36769]',
        },
        {
          label: 'Draft',
          count: summary?.draftProducts ?? 0,
          color: 'bg-[#a4aabb]',
        },
      ]}
    />
  );
}
