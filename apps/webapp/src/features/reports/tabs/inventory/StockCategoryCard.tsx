import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import type React from 'react';

import CompactValue from '@/components/CompactValue';

import { formatEnumLabel } from '../../__helpers';
import type { InventoryReportData } from '../../__types';

type Props = {
  data?: InventoryReportData;
  isLoading: boolean;
};

const StockCategoryCard: React.FC<Props> = ({ data, isLoading }) => {
  const categories = data?.stockCategories.slice(0, 7) ?? [];

  const maxCategoryValue = Math.max(
    1,
    ...categories.map((cat) => cat.totalValue),
  );

  return (
    <Card className="gap-4 p-4 sm:p-5 bg-white border-gray-200 shadow-none">
      <CardHeader className="p-0">
        <h2 className="text-sm font-semibold text-slate-900">
          Pharmacology & supply valuation
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Top stock categories by current inventory value (as of today)
        </p>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-5 w-4/6" />
          </div>
        ) : categories.length === 0 ? (
          <p className="py-4 text-xs text-slate-600">
            No stock products added to clinic inventory yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {categories.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-slate-800">
                    {formatEnumLabel(cat.category)} ({cat.skuCount})
                  </span>
                  <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                    <CompactValue
                      value={cat.totalValue}
                      format="currency"
                      fixedDecimals
                    />
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${cat.totalValue > 0 ? Math.max(8, (cat.totalValue / maxCategoryValue) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StockCategoryCard;
