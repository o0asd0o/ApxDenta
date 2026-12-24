import type { ReportDocument } from '@repo/domain/reports';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';
import { useEffect, useMemo } from 'react';

import CompactValue from '@/components/CompactValue';
import { useTRPC } from '@/lib/trpc';

import { buildInventoryReportDocument } from '../../__export-builders';
import { formatPercentValue } from '../../__helpers';
import type { ReportMetricItem, ReportQueryRange } from '../../__types';
import ReportErrorState from '../../components/ReportErrorState';
import ReportMetricStrip from '../../components/ReportMetricStrip';
import ClinicalUsageCard from './ClinicalUsageCard';
import StockCategoryCard from './StockCategoryCard';
import StockInventoryTable from './StockInventoryTable';

type Props = {
  queryInput: ReportQueryRange;
  periodLabel: string;
  onDocumentChange: (document: ReportDocument | null) => void;
};

const InventoryReportTab: React.FC<Props> = ({
  queryInput,
  periodLabel,
  onDocumentChange,
}) => {
  const trpc = useTRPC();

  const { data, isPending, isError, refetch } = useQuery(
    trpc.reports.getInventory.queryOptions(queryInput),
  );

  const report = data?.data;

  useEffect(() => {
    if (!report) {
      onDocumentChange(null);

      return;
    }

    onDocumentChange(
      buildInventoryReportDocument(report, periodLabel, new Date()),
    );
  }, [report, periodLabel, onDocumentChange]);

  const alertSkus =
    (report?.summary.lowStockCount ?? 0) +
    (report?.summary.outOfStockCount ?? 0);

  const metrics: ReportMetricItem[] = useMemo(() => {
    const summary = report?.summary;
    const supplyRatio = summary?.supplyCostRatio;

    const orderSpendDetail =
      supplyRatio !== null && supplyRatio !== undefined
        ? `${summary?.stockOrdersCount ?? 0} orders · ${formatPercentValue(supplyRatio)} of revenue`
        : `${summary?.stockOrdersCount ?? 0} orders in selected period`;

    return [
      {
        id: 'physical-assets',
        label: 'Physical Asset Value',
        scopeLabel: 'As of today',
        value: (
          <CompactValue
            value={summary?.totalPhysicalAssetValue ?? 0}
            format="currency"
          />
        ),
        detail: (
          <>
            Stocks{' '}
            <CompactValue value={summary?.stockValue ?? 0} format="currency" />,
            Peripherals{' '}
            <CompactValue
              value={summary?.peripheralValue ?? 0}
              format="currency"
            />
          </>
        ),
        tone: 'brand',
      },
      {
        id: 'stock-alerts',
        label: 'Reorder Alerts',
        scopeLabel: 'As of today',
        value: <CompactValue value={alertSkus} />,
        detail: `${summary?.lowStockCount ?? 0} low stock, ${summary?.outOfStockCount ?? 0} out of stock`,
        tone:
          (summary?.outOfStockCount ?? 0) > 0
            ? 'danger'
            : alertSkus > 0
              ? 'warning'
              : 'success',
      },
      {
        id: 'stock-orders',
        label: 'Stock Orders Spend',
        scopeLabel: 'In period',
        value: (
          <CompactValue
            value={summary?.stockOrdersSpend ?? 0}
            format="currency"
          />
        ),
        detail: orderSpendDetail,
      },
      {
        id: 'peripheral-units',
        label: 'Peripheral Units',
        scopeLabel: 'As of today',
        value: <CompactValue value={summary?.totalPeripheralUnits ?? 0} />,
        detail: `${summary?.assignedPeripheralUnits ?? 0} assigned, ${summary?.sparePeripheralUnits ?? 0} spare`,
      },
    ];
  }, [report?.summary, alertSkus]);

  return (
    <div
      id="report-panel-inventory"
      role="tabpanel"
      aria-labelledby="report-tab-inventory"
      className="space-y-5"
    >
      {isError && (
        <ReportErrorState
          message="Could not load clinical supplies and physical assets metrics."
          onRetry={() => refetch()}
        />
      )}

      <ReportMetricStrip
        label="Supplies and assets summary metrics"
        items={metrics}
        isLoading={isPending}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
        <StockCategoryCard data={report} isLoading={isPending} />
        <ClinicalUsageCard
          clinicalUsage={report?.clinicalUsage ?? []}
          vendorOrders={report?.vendorOrders ?? []}
          isLoading={isPending}
        />
      </div>

      <StockInventoryTable />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-600">
        <span>
          Full peripheral equipment registry and asset valuations are included
          in Excel and PDF exports.
        </span>
        <Link
          to="/peripherals"
          className="inline-flex min-h-11 sm:min-h-0 items-center font-medium text-primary hover:underline"
        >
          Open Peripherals Registry
        </Link>
      </div>
    </div>
  );
};

export default InventoryReportTab;
