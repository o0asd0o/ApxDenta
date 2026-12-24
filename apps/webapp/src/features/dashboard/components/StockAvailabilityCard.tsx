import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Skeleton,
} from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import React from 'react';

import CompactValue from '@/components/CompactValue';

import type { DashboardStockAvailability } from '../__types';

type Props = {
  data?: DashboardStockAvailability;
  isLoading: boolean;
};

const StockAvailabilityCard: React.FC<Props> = ({ data, isLoading }) => {
  const totalAsset = data?.totalAsset ?? 0;
  const totalProduct = data?.totalProduct ?? 0;
  const availablePercent = data?.availablePercent ?? 0;
  const lowStockPercent = data?.lowStockPercent ?? 0;
  const outOfStockPercent = data?.outOfStockPercent ?? 0;
  const lowStockItems = data?.lowStockItems ?? [];

  return (
    <Card className="gap-4 h-full p-4">
      <CardHeader className="flex flex-row items-center justify-between pb-2 pl-1 pr-0">
        <p className="text-sm font-semibold text-gray-900">
          Stock Availability
        </p>
        <span className="text-xs text-gray-500">Current snapshot</span>
      </CardHeader>
      <CardContent className="space-y-4 px-0">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex gap-6">
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-8 w-28" />
              </div>
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-8 w-16" />
              </div>
            </div>
            <Skeleton className="h-3 w-full rounded-full" />
            <div className="pt-2 border-t space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          </div>
        ) : (
          <>
            <div className="flex gap-6">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 uppercase font-semibold">
                  Total Asset
                </p>
                <p className="text-2xl font-semibold text-gray-900 tabular-nums truncate">
                  <CompactValue value={totalAsset} format="currency" />
                </p>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 uppercase font-semibold">
                  Total Product
                </p>
                <p className="text-2xl font-semibold text-gray-900 tabular-nums">
                  <CompactValue value={totalProduct} />
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex h-3 rounded-full overflow-hidden bg-gray-100">
                <div
                  className="bg-emerald-500 transition-all duration-300"
                  style={{ width: `${availablePercent}%` }}
                />
                <div
                  className="bg-amber-500 transition-all duration-300"
                  style={{ width: `${lowStockPercent}%` }}
                />
                <div
                  className="bg-rose-500 transition-all duration-300"
                  style={{ width: `${outOfStockPercent}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-gray-600">
                    Available ({data?.inStockCount ?? 0})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span className="text-gray-600">
                    Low Stock ({data?.lowStockCount ?? 0})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span className="text-gray-600">
                    Out of stock ({data?.outOfStockCount ?? 0})
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-gray-500 uppercase font-semibold">
                  Low Stock
                </p>
                <Button
                  asChild
                  variant="ghost"
                  className="text-xs text-blue-600 min-h-11 min-w-11 px-2 sm:min-h-0 sm:min-w-0 sm:h-auto sm:p-0 hover:bg-transparent hover:text-blue-700"
                >
                  <Link
                    to="/stocks"
                    search={{ statusIn: ['LOW_STOCK', 'OUT_OF_STOCK'] }}
                  >
                    View all
                  </Link>
                </Button>
              </div>

              {totalProduct === 0 ? (
                <p className="py-3 text-sm text-gray-500">
                  No stock products added yet.
                </p>
              ) : lowStockItems.length === 0 ? (
                <p className="py-3 text-sm text-gray-500">
                  All stock levels are healthy.
                </p>
              ) : (
                <div className="space-y-1">
                  {lowStockItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0"
                    >
                      <span className="text-sm text-gray-700 truncate">
                        {item.name}
                      </span>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="text-sm text-gray-500 tabular-nums">
                          Qty: {item.quantity}
                        </span>
                        <Button
                          asChild
                          variant="ghost"
                          className="text-xs text-blue-600 min-h-11 min-w-11 px-2 sm:min-h-0 sm:min-w-0 sm:h-auto sm:p-0 hover:bg-transparent hover:text-blue-700"
                        >
                          <Link
                            to="/stocks/orders/new"
                            search={{ stockId: item.id }}
                          >
                            Order
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default StockAvailabilityCard;
