import React from 'react';

import type {
  DashboardFinance,
  DashboardPatients,
  DashboardPopularTreatment,
  DashboardStockAvailability,
} from '../__types';
import CashflowOverviewCard from './CashflowOverviewCard';
import ExpensesChart from './ExpensesChart';
import PatientsCard from './PatientsCard';
import PopularTreatmentsCard from './PopularTreatmentsCard';
import StockAvailabilityCard from './StockAvailabilityCard';

type Props = {
  canViewFinance: boolean;
  canViewPhysicalAsset: boolean;
  finance?: DashboardFinance;
  patients?: DashboardPatients;
  popularTreatments?: DashboardPopularTreatment[];
  stockAvailability?: DashboardStockAvailability;
  rangeLabel: string;
  isLoading: boolean;
};

const ClinicDashboardContent: React.FC<Props> = ({
  canViewFinance,
  canViewPhysicalAsset,
  finance,
  patients,
  popularTreatments,
  stockAvailability,
  rangeLabel,
  isLoading,
}) => {
  return (
    <>
      {canViewFinance && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <CashflowOverviewCard
            cashflow={finance?.cashflow}
            incomeExpense={finance?.incomeExpense}
            granularity={finance?.granularity}
            liquidBalance={finance?.liquidBalance}
            rangeLabel={rangeLabel}
            isLoading={isLoading}
          />

          <ExpensesChart data={finance?.expenses} isLoading={isLoading} />
        </div>
      )}

      {canViewPhysicalAsset ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="flex flex-col gap-6 min-h-[370px]">
            <PatientsCard data={patients} isLoading={isLoading} />
            <PopularTreatmentsCard
              data={popularTreatments}
              isLoading={isLoading}
            />
          </div>

          <div className="min-h-[370px]">
            <StockAvailabilityCard
              data={stockAvailability}
              isLoading={isLoading}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PatientsCard data={patients} isLoading={isLoading} />
          <PopularTreatmentsCard
            data={popularTreatments}
            isLoading={isLoading}
          />
        </div>
      )}
    </>
  );
};

export default ClinicDashboardContent;
