import type { AppRouter } from '@repo/domain/server';
import type { inferRouterOutputs } from '@trpc/server';

type DashboardOutputs = inferRouterOutputs<AppRouter>['dashboard'];

export type DashboardOverview = DashboardOutputs['getOverview']['data'];

export type DashboardFinance = NonNullable<DashboardOverview['finance']>;

export type DashboardGranularity = DashboardFinance['granularity'];

export type DashboardCashflow = DashboardFinance['cashflow'];

export type DashboardIncomeExpense = DashboardFinance['incomeExpense'];

export type DashboardExpenses = DashboardFinance['expenses'];

export type DashboardExpenseCategory =
  DashboardExpenses['breakdown'][number]['category'];

export type DashboardPatients = DashboardOverview['patients'];

export type DashboardPopularTreatment =
  DashboardOverview['popularTreatments'][number];

export type DashboardStockAvailability = DashboardOverview['stockAvailability'];
