import type { ReportDocument } from '@repo/domain/reports';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';
import { useEffect, useMemo } from 'react';

import CompactValue from '@/components/CompactValue';
import { useTRPC } from '@/lib/trpc';

import { buildFinancialReportDocument } from '../../__export-builders';
import { formatPercentValue } from '../../__helpers';
import type { ReportMetricItem, ReportQueryRange } from '../../__types';
import ReportErrorState from '../../components/ReportErrorState';
import ReportMetricStrip from '../../components/ReportMetricStrip';
import BalanceDueAgingCard from './BalanceDueAgingCard';
import BillingLedgerTable from './BillingLedgerTable';
import CollectionsBreakdownCard from './CollectionsBreakdownCard';

type Props = {
  queryInput: ReportQueryRange;
  periodLabel: string;
  onDocumentChange: (document: ReportDocument | null) => void;
};

const FinancialReportTab: React.FC<Props> = ({
  queryInput,
  periodLabel,
  onDocumentChange,
}) => {
  const trpc = useTRPC();

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getFinancial.queryOptions(queryInput),
  );

  const report = data?.data;

  useEffect(() => {
    if (!report) {
      onDocumentChange(null);

      return;
    }

    onDocumentChange(
      buildFinancialReportDocument(report, periodLabel, new Date()),
    );
  }, [report, periodLabel, onDocumentChange]);

  const metrics: ReportMetricItem[] = useMemo(() => {
    const summary = report?.summary;

    return [
      {
        id: 'collected-revenue',
        label: 'Collected Revenue',
        scopeLabel: 'In period',
        value: (
          <CompactValue
            value={summary?.collectedRevenue ?? 0}
            format="currency"
          />
        ),
        detail: `${summary?.paidBillsCount ?? 0} paid · ${formatPercentValue(summary?.collectionRatio ?? 0)} collected`,
        delta: summary?.revenueChangePercent ?? null,
        tone: 'success',
      },
      {
        id: 'balance-due',
        label: 'Total Balance Due',
        scopeLabel: 'As of today',
        value: (
          <CompactValue
            value={summary?.totalBalanceDue ?? 0}
            format="currency"
          />
        ),
        detail: `${summary?.totalUnpaidBillsCount ?? 0} open unpaid bills`,
        tone: (summary?.totalBalanceDue ?? 0) > 0 ? 'danger' : 'default',
      },
      {
        id: 'expenses',
        label: 'Operating Expenses',
        scopeLabel: 'In period',
        value: (
          <CompactValue value={summary?.totalExpenses ?? 0} format="currency" />
        ),
        detail: (
          <>
            Net cashflow{' '}
            <CompactValue value={summary?.netCashflow ?? 0} format="currency" />
          </>
        ),
        delta: summary?.expenseChangePercent ?? null,
        deltaInverted: true,
      },
      {
        id: 'gross-profit',
        label: 'Gross Profit',
        scopeLabel: 'In period',
        value:
          summary?.grossProfit !== null &&
          summary?.grossProfit !== undefined ? (
            <CompactValue value={summary.grossProfit} format="currency" />
          ) : (
            'Unavailable'
          ),
        detail:
          summary?.grossProfit !== null &&
          summary?.grossProfit !== undefined ? (
            <>
              Liquid balance{' '}
              <CompactValue
                value={summary.totalLiquidBalance}
                format="currency"
              />
            </>
          ) : (
            'Missing direct costs on paid bills'
          ),
        tone: 'brand',
      },
    ];
  }, [report?.summary]);

  return (
    <div
      id="report-panel-financial"
      role="tabpanel"
      aria-labelledby="report-tab-financial"
      className="space-y-5"
    >
      {isError && (
        <ReportErrorState
          message="Could not load financial and billing metrics for this date range."
          onRetry={() => refetch()}
        />
      )}

      <ReportMetricStrip
        label="Financial summary metrics"
        items={metrics}
        isLoading={isPending}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <BalanceDueAgingCard data={report} isLoading={isPending} />
        <CollectionsBreakdownCard data={report} isLoading={isPending} />
      </div>

      <BillingLedgerTable queryInput={queryInput} />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-600">
        <span>
          Clinic account balances and period movement are included in Excel and
          PDF exports.
        </span>
        <Link
          to="/accounts"
          className="inline-flex min-h-11 sm:min-h-0 items-center font-medium text-primary hover:underline"
        >
          Manage Clinic Accounts
        </Link>
      </div>
    </div>
  );
};

export default FinancialReportTab;
