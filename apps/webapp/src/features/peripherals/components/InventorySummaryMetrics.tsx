import { cn } from '@/lib/utils';
import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { Boxes, CircleDollarSign, Layers3, Plug } from 'lucide-react';
import type React from 'react';
import {
  formatAssetValue,
  formatCompactAssetValue,
} from '../__helpers';
import type { PeripheralProductColumnType } from '../__types';

type MetricCardProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
  tone?: 'default' | 'accent';
};

const MetricCard: React.FC<MetricCardProps> = ({
  icon,
  label,
  value,
  hint,
  tone = 'default',
}) => {
  return (
    <div
      className={cn(
        'flex flex-1 items-center gap-3 rounded-2xl border border-primary-100/80 bg-white/85 px-4 py-3 shadow-sm',
        tone === 'accent' && 'bg-primary-50/40',
      )}
    >
      <div
        className={cn(
          'inline-flex size-10 items-center justify-center rounded-xl',
          tone === 'accent'
            ? 'bg-primary text-primary-foreground'
            : 'bg-primary-50 text-primary',
        )}
      >
        {icon}
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
        <span className="truncate text-lg font-semibold leading-tight text-foreground">
          {value}
        </span>
        {hint ? (
          <span className="text-[11px] text-muted-foreground">{hint}</span>
        ) : null}
      </div>
    </div>
  );
};

const summarizeProducts = (
  products: PeripheralProductColumnType[] | undefined,
) => {
  if (!products || products.length === 0) {
    return {
      productCount: 0,
      totalUnits: 0,
      assignedUnits: 0,
      inUseProducts: 0,
      availableProducts: 0,
      totalAssetValue: 0,
    };
  }

  return products.reduce(
    (acc, product) => {
      acc.productCount += 1;
      acc.totalUnits += product.totalUnits;
      acc.assignedUnits += product.assignedUnits;
      acc.inUseProducts += product.displayStatus === 'USED' ? 1 : 0;
      acc.availableProducts += product.displayStatus === 'NOT_USED' ? 1 : 0;
      acc.totalAssetValue += product.assetValue;
      return acc;
    },
    {
      productCount: 0,
      totalUnits: 0,
      assignedUnits: 0,
      inUseProducts: 0,
      availableProducts: 0,
      totalAssetValue: 0,
    },
  );
};

type Props = {
  filters: {
    search?: string;
    category?: import('@repo/domain/db').PeripheralCategory;
    statusIn?: import('@repo/schemas').PeripheralUnitLifecycleStatus[];
  };
  pagination: { current: number; pageSize: number };
};

const InventorySummaryMetrics: React.FC<Props> = ({ filters, pagination }) => {
  const trpc = useTRPC();

  const { data } = useQuery(
    trpc.peripherals.getPeripheralProducts.queryOptions({
      search: filters.search,
      category: filters.category,
      statusIn: filters.statusIn,
      perPage: pagination.pageSize,
      page: 1,
      excludeTotalCount: true,
    }),
  );

  const products = (data?.data ?? []) as unknown as PeripheralProductColumnType[];
  const summary = summarizeProducts(products);

  const freeUnits = Math.max(summary.totalUnits - summary.assignedUnits, 0);

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        icon={<Boxes className="size-4" />}
        label="Active products"
        value={String(summary.productCount)}
        hint={`${summary.inUseProducts} in use · ${summary.availableProducts} available`}
      />
      <MetricCard
        icon={<Layers3 className="size-4" />}
        label="Units tracked"
        value={String(summary.totalUnits)}
        hint={`${summary.assignedUnits} assigned · ${freeUnits} free`}
      />
      <MetricCard
        icon={<Plug className="size-4" />}
        label="Assigned units"
        value={String(summary.assignedUnits)}
        hint="Linked to an active peripheral set"
        tone="accent"
      />
      <MetricCard
        icon={<CircleDollarSign className="size-4" />}
        label="Total asset value"
        value={formatCompactAssetValue(summary.totalAssetValue)}
        hint={formatAssetValue(summary.totalAssetValue)}
      />
    </div>
  );
};

export default InventorySummaryMetrics;
