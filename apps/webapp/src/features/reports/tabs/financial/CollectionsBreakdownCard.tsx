import { Card, CardContent, CardHeader, Skeleton } from '@repo/ui/components';
import type React from 'react';

import CompactValue from '@/components/CompactValue';

import { BILL_TYPE_LABELS, lookupText } from '../../__helpers';
import type { FinancialReportData } from '../../__types';

type Props = {
  data?: FinancialReportData;
  isLoading: boolean;
};

const CollectionsBreakdownCard: React.FC<Props> = ({ data, isLoading }) => {
  const methods = data?.paymentMethods ?? [];
  const billTypes = data?.billTypes ?? [];
  const maxMethodTotal = Math.max(1, ...methods.map((item) => item.total));

  return (
    <Card className="gap-4 p-4 sm:p-5 bg-white border-gray-200 shadow-none">
      <CardHeader className="p-0">
        <h2 className="text-sm font-semibold text-slate-900">
          Collections by method & charge type
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Settled inflows by payment channel and booking vs treatment bills
        </p>
      </CardHeader>

      <CardContent className="p-0 space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase text-slate-600">
                Payment Methods
              </p>
              {methods.length === 0 ? (
                <p className="text-xs text-slate-600">
                  No settled payments in this period.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {methods.map((item) => (
                    <div key={item.method} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-slate-800">
                          {item.method} ({item.count})
                        </span>
                        <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                          <CompactValue
                            value={item.total}
                            format="currency"
                            fixedDecimals
                          />
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${Math.max(8, (item.total / maxMethodTotal) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 pt-3 space-y-2">
              <p className="text-xs font-semibold uppercase text-slate-600">
                Billing by Charge Type
              </p>
              {billTypes.length === 0 ? (
                <p className="text-xs text-slate-600">
                  No bills issued or paid in this period.
                </p>
              ) : (
                <div className="space-y-2">
                  {billTypes.map((item) => (
                    <div
                      key={item.billType}
                      className="rounded-lg bg-gray-50 px-3 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                        <span className="font-medium text-slate-900">
                          {lookupText(BILL_TYPE_LABELS, item.billType)}
                        </span>
                        <span className="shrink-0 whitespace-nowrap font-semibold text-[#047857] tabular-nums">
                          <CompactValue
                            value={item.paidAmount}
                            format="currency"
                            fixedDecimals
                          />{' '}
                          paid
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
                        {item.paidCount} paid
                        {item.unpaidCount > 0 ? (
                          <>
                            {' · '}
                            {item.unpaidCount} unpaid (
                            <CompactValue
                              value={item.unpaidAmount}
                              format="currency"
                              fixedDecimals
                            />
                            )
                          </>
                        ) : (
                          ' · 0 unpaid'
                        )}
                      </p>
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

export default CollectionsBreakdownCard;
