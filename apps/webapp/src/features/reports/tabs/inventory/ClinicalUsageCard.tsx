import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import type React from 'react';

import CompactValue from '@/components/CompactValue';

import type { InventoryReportData } from '../../__types';

type Props = {
  clinicalUsage: InventoryReportData['clinicalUsage'];
  vendorOrders: InventoryReportData['vendorOrders'];
  isLoading: boolean;
};

const ClinicalUsageCard: React.FC<Props> = ({
  clinicalUsage,
  vendorOrders,
  isLoading,
}) => {
  return (
    <Card className="gap-4 p-4 sm:p-5 bg-white border-gray-200 shadow-none">
      <CardHeader className="p-0">
        <h2 className="text-sm font-semibold text-slate-900">
          Clinical consumption & vendor supply orders
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Components and medicines logged in completed Medical Records plus
          period vendor spend
        </p>
      </CardHeader>

      <CardContent className="p-0 space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase text-slate-600">
                Recorded Clinical Usage
              </p>
              {clinicalUsage.length === 0 ? (
                <p className="rounded-lg bg-gray-50 px-3 py-2.5 text-xs text-slate-600">
                  No components or medicines logged in this range. Usage appears
                  automatically once completed Medical Records include items.
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {clinicalUsage.slice(0, 6).map((item) => (
                    <li
                      key={item.key}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="truncate text-slate-800">
                        <span className="font-medium text-slate-900">
                          {item.name}
                        </span>{' '}
                        <span className="text-slate-600">
                          (
                          {item.itemType === 'MEDICINE'
                            ? 'Medicine'
                            : 'Component'}
                          )
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                        {item.totalQuantity} qty · {item.visitCount}{' '}
                        {item.visitCount === 1 ? 'visit' : 'visits'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-gray-200 pt-3 space-y-2">
              <p className="text-xs font-semibold uppercase text-slate-600">
                Stock Orders by Vendor
              </p>
              {vendorOrders.length === 0 ? (
                <p className="text-xs text-slate-600">
                  No non-cancelled stock orders in this period.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {vendorOrders.slice(0, 5).map((vendor) => (
                    <li
                      key={vendor.vendorId}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="truncate text-slate-800">
                        {vendor.vendorName} ({vendor.orderCount}{' '}
                        {vendor.orderCount === 1 ? 'order' : 'orders'})
                      </span>
                      <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                        <CompactValue
                          value={vendor.totalSpend}
                          format="currency"
                          fixedDecimals
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default ClinicalUsageCard;
