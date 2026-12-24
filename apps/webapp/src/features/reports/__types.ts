import type { AppRouter } from '@repo/domain/server';
import type { inferRouterOutputs } from '@trpc/server';
import type React from 'react';

type RouterOutputs = inferRouterOutputs<AppRouter>;

export type ReportAccessData = RouterOutputs['reports']['getAccess']['data'];

export type ClinicalReportData =
  RouterOutputs['reports']['getClinical']['data'];

export type PatientsReportData =
  RouterOutputs['reports']['getPatients']['data'];

export type ProvidersReportData =
  RouterOutputs['reports']['getProviders']['data'];

export type FinancialReportData =
  RouterOutputs['reports']['getFinancial']['data'];

export type InventoryReportData =
  RouterOutputs['reports']['getInventory']['data'];

export type ReportRange = {
  from: Date;
  to: Date;
};

export type ReportQueryRange = {
  from: Date;
  until: Date;
  timeZone: string;
};

export type ReportMetricItem = {
  id: string;
  label: string;
  scopeLabel?: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  delta?: number | null;
  deltaInverted?: boolean;
  tone?: 'default' | 'brand' | 'success' | 'warning' | 'danger';
};
