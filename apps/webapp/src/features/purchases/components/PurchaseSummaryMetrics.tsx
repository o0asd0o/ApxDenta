import { ShoppingCart } from 'lucide-react';
import type React from 'react';

import SummaryBreakdown from '@/components/SummaryBreakdown';

import {
  formatPurchaseCurrency,
  formatWholePurchaseCurrency,
} from '../__helpers';
import type { PurchaseSummaryData } from '../__types';

type Props = {
  summary?: PurchaseSummaryData;
  loading: boolean;
  error: boolean;
};

const PurchaseSummaryMetrics: React.FC<Props> = ({
  summary,
  loading,
  error,
}) => {
  if (error) {
    return (
      <p role="alert" className="px-6 py-10 text-sm text-destructive">
        Unable to load purchase totals.
      </p>
    );
  }

  const totalRecords = summary?.totalRecords ?? 0;
  const vendorCount = summary?.vendorCount ?? 0;

  return (
    <section
      aria-label="Purchases summary"
      aria-busy={loading}
      className="flex flex-wrap items-center gap-x-8 gap-y-5 px-5 pt-8 pb-6 sm:px-6"
    >
      <div className="flex items-start gap-3 sm:border-r sm:pr-8">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eff1fc] text-primary">
          <ShoppingCart className="size-[20px]" />
        </span>
        <div>
          <h2 className="text-xs font-semibold uppercase text-muted-foreground">
            Total purchases
          </h2>
          <p className="mt-2 text-[28px] leading-9 font-semibold tracking-tight tabular-nums">
            {loading
              ? '—'
              : formatWholePurchaseCurrency(summary?.totalSpend ?? 0)}
          </p>
          {!loading && summary && (
            <p className="mt-1 text-xs text-muted-foreground">
              <span className="font-medium text-teal-700">
                {formatPurchaseCurrency(summary.paidSpend)} paid
              </span>
              {' · '}
              <span className="font-medium text-amber-700">
                {formatPurchaseCurrency(summary.unpaidSpend)} unpaid
              </span>
            </p>
          )}
        </div>
      </div>

      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <strong className="text-[21px] leading-6 font-semibold text-foreground">
            {loading ? '—' : totalRecords.toLocaleString()}
          </strong>
          <span>
            record{totalRecords !== 1 && 's'}
            {!loading && (
              <>
                {' · '}
                {vendorCount.toLocaleString()} vendor
                {vendorCount !== 1 && 's'}
              </>
            )}
          </span>
        </div>
        <SummaryBreakdown
          loading={loading}
          segments={[
            {
              label: 'Purchases',
              count: summary?.generalCount ?? 0,
              color: 'bg-[#4f6ef7]',
            },
            {
              label: 'Stock orders',
              count: summary?.stockOrdersCount ?? 0,
              color: 'bg-[#10c4c5]',
            },
            {
              label: 'Equipment',
              count: summary?.equipmentCount ?? 0,
              color: 'bg-[#ee9c30]',
            },
          ]}
        />
      </div>
    </section>
  );
};

export default PurchaseSummaryMetrics;
