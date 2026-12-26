import type { AppRouter } from '@repo/domain/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createTRPCClient } from '@trpc/client';
import { observable } from '@trpc/server/observable';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { TRPCProvider } from '@/lib/trpc';

import {
  buildClinicalReportDocument,
  buildProvidersReportDocument,
} from './__export-builders';
import type {
  ClinicalReportData,
  FinancialReportData,
  InventoryReportData,
  PatientsReportData,
  ProvidersReportData,
  ReportAccessData,
} from './__types';
import Reports from './Reports';

const clinicInfo = {
  name: 'Avicena Dental Clinic',
  address: '845 Euclid Avenue, Makati',
  slogan: 'Care with precision',
};

const paginatedInputSchema = z.object({
  page: z.number().optional(),
  perPage: z.number().optional(),
  search: z.string().optional(),
  status: z.string().optional(),
  excludeTotalCount: z.boolean().optional(),
});

const paginateArray = <T,>(
  rows: T[],
  page = 1,
  perPage = 10,
  excludeTotalCount = false,
) => {
  const start = (page - 1) * perPage;
  const slice = rows.slice(start, start + perPage);

  return {
    data: slice,
    hasNextPage: start + perPage < rows.length,
    hasPrevPage: page > 1,
    endCursor: null,
    count: excludeTotalCount ? 0 : rows.length,
  };
};

const clinicalFixture = (canViewFinance: boolean): ClinicalReportData => ({
  clinic: clinicInfo,
  granularity: 'week',
  canViewFinance,
  summary: {
    totalReservations: 24,
    completedReservations: 20,
    cancelledReservations: 2,
    noShowReservations: 1,
    activeReservations: 1,
    completionRate: 83.3,
    noShowCancelRate: 12.5,
    reservationsChangePercent: 14.3,
    completedChangePercent: 11.1,
    averageDurationMinutes: 45,
    proposedServices: 30,
    approvedServices: 24,
    caseAcceptanceRate: 80,
    medicalServicesCount: 22,
    medicalServicesCompleted: 18,
    cosmeticServicesCount: 8,
  },
  series: [
    {
      key: '2026-12-01',
      label: 'Dec 1-7',
      rangeLabel: 'Dec 1 - Dec 7, 2026',
      total: 12,
      completed: 10,
      cancelled: 1,
      noShow: 0,
      active: 1,
    },
  ],
  treatments: [
    {
      id: 'treat-1',
      name: 'Oral Prophylaxis',
      category: 'MEDICAL_SERVICE',
      visitType: 'SINGLE_VISIT',
      totalVisits: 14,
      completedVisits: 12,
      cancelledVisits: 1,
      noShowVisits: 1,
      completionRate: 85.7,
      proposedServices: 15,
      approvedServices: 13,
      acceptanceRate: 86.7,
      averageDurationMinutes: 40,
      averageRating: 4.9,
      ratingCount: 10,
      billedTotal: canViewFinance ? 28000 : null,
      collectedTotal: canViewFinance ? 26000 : null,
    },
    {
      id: 'treat-2',
      name: 'Teeth Whitening',
      category: 'COSMETIC_SERVICE',
      visitType: 'SINGLE_VISIT',
      totalVisits: 6,
      completedVisits: 5,
      cancelledVisits: 1,
      noShowVisits: 0,
      completionRate: 83.3,
      proposedServices: 8,
      approvedServices: 6,
      acceptanceRate: 75,
      averageDurationMinutes: 60,
      averageRating: 4.7,
      ratingCount: 4,
      billedTotal: canViewFinance ? 48000 : null,
      collectedTotal: canViewFinance ? 48000 : null,
    },
  ],
  toothConditions: [
    {
      id: 'cond-1',
      code: 'CAR',
      name: 'Dental Caries',
      totalCases: 12,
      approvedCases: 10,
      completedCases: 8,
      sharePercent: 60,
    },
  ],
  recentEncounters: [
    {
      id: 'res-1',
      startTime: new Date('2026-12-20T09:00:00Z'),
      duration: 45,
      status: 'DONE',
      patientName: 'Elena Alvarez',
      doctorName: 'Dr. Carlo Mendoza',
      treatmentName: 'Oral Prophylaxis',
      treatmentCategory: 'MEDICAL_SERVICE',
      peripheralSetName: 'Operatory 1',
      hasCheckup: true,
      hasRecord: true,
    },
  ],
});

const patientsFixture: PatientsReportData = {
  clinic: clinicInfo,
  summary: {
    totalPatients: 48,
    newPatientsInPeriod: 9,
    returningPatientsInPeriod: 17,
    newPatientsPercent: 34.6,
    returningPatientsPercent: 65.4,
    newPatientsChangePercent: 12.5,
    newStatusCount: 9,
    activeStatusCount: 35,
    inactiveStatusCount: 4,
    patientsWithCheckup: 32,
    patientsWithAnyRiskAlert: 7,
    patientsWithAllergies: 4,
    patientsWithConditions: 3,
    patientsWithElevatedBp: 2,
    overdueRecallCount: 6,
  },
  demographics: {
    maleCount: 22,
    femaleCount: 26,
    ageGroups: [
      { group: '18-30', male: 8, female: 10, total: 18 },
      { group: '31-45', male: 14, female: 16, total: 30 },
    ],
  },
  oralHygiene: {
    brushingTwiceDailyRate: 79.2,
    flossingRate: 54.2,
    mouthwashRate: 45.8,
    lastDentalVisitBreakdown: [
      { key: 'LESS_THAN_6_MONTHS', count: 24, percent: 50 },
    ],
  },
  medicalAlerts: {
    topAllergies: [{ label: 'Penicillin', count: 3 }],
    topConditions: [{ label: 'Hypertension', count: 2 }],
    occlusionBreakdown: [{ key: 'NORMAL', count: 28, percent: 87.5 }],
  },
  patients: [
    {
      id: 'pat-1',
      name: 'Elena Alvarez',
      age: 34,
      gender: 'FEMALE',
      status: 'ACTIVE',
      visitsInPeriod: 2,
      totalVisits: 5,
      lastVisitAt: new Date('2026-12-20T09:00:00Z'),
      nextVisitAt: null,
      latestBp: '142/92',
      elevatedBp: true,
      allergies: ['Penicillin'],
      conditions: ['Hypertension'],
      pendingServicesCount: 1,
      needsRecall: true,
    },
  ],
};

const providersFixture: ProvidersReportData = {
  clinic: clinicInfo,
  canViewFinance: true,
  summary: {
    activeDoctorsCount: 3,
    totalDoctorsCount: 3,
    totalChairHours: 42.5,
    totalDoctorVisits: 24,
    doctorCompletionRate: 83.3,
    averageVisitsPerDoctor: 8,
    averageBilledPerChairHour: 1505.88,
    activePeripheralSetsCount: 2,
    expiredCertificationsCount: 1,
    expiringSoonCertificationsCount: 0,
  },
  doctors: [
    {
      id: 'doc-1',
      name: 'Dr. Carlo Mendoza',
      position: 'Lead Dentist',
      specialty: 'Restorative Dentistry',
      employmentType: 'FULL_TIME',
      status: 'ACTIVE',
      totalVisits: 16,
      completedVisits: 14,
      cancelledVisits: 1,
      noShowVisits: 1,
      completionRate: 87.5,
      uniquePatients: 12,
      chairHours: 24.5,
      checkupsCount: 14,
      recordsCount: 13,
      proposedServices: 18,
      approvedServices: 15,
      acceptanceRate: 83.3,
      billedTotal: 64000,
      billedPerChairHour: 2612.24,
      collectedTotal: 60000,
    },
  ],
  peripheralSets: [
    {
      id: 'set-1',
      name: 'Operatory 1',
      description: 'General & Restorative',
      isActive: true,
      assignedUnitsCount: 4,
      totalVisits: 16,
      completedVisits: 14,
      bookedHours: 24.5,
      utilizationShare: 62.5,
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      staffName: 'Dr. Carlo Mendoza',
      staffType: 'DOCTOR',
      name: 'PRC Dental License',
      issuer: 'PRC',
      credentialId: 'PRC-00412',
      issueDate: new Date('2022-01-01T00:00:00Z'),
      expiryDate: new Date('2025-12-01T00:00:00Z'),
      complianceStatus: 'EXPIRED',
    },
  ],
};

const financialFixture: FinancialReportData = {
  clinic: clinicInfo,
  granularity: 'week',
  summary: {
    collectedRevenue: 125000,
    previousRevenue: 100000,
    revenueChangePercent: 25,
    collectionRatio: 89.6,
    paidBillsCount: 18,
    unpaidInPeriodAmount: 14500,
    unpaidInPeriodCount: 3,
    totalBalanceDue: 18500,
    totalUnpaidBillsCount: 4,
    totalExpenses: 42000,
    expenseChangePercent: -5,
    netCashflow: 83000,
    netCashflowChangePercent: 30,
    grossProfit: 92000,
    totalLiquidBalance: 245000,
  },
  series: [
    {
      key: '2026-12-01',
      label: 'Dec 1-7',
      rangeLabel: 'Dec 1 - Dec 7, 2026',
      income: 65000,
      expense: 22000,
      net: 43000,
    },
  ],
  agingBuckets: [
    {
      key: '0_30',
      label: '0-30 days',
      count: 3,
      amount: 14500,
      sharePercent: 78.4,
    },
    {
      key: '31_60',
      label: '31-60 days',
      count: 1,
      amount: 4000,
      sharePercent: 21.6,
    },
    {
      key: '61_90',
      label: '61-90 days',
      count: 0,
      amount: 0,
      sharePercent: 0,
    },
    {
      key: '90_PLUS',
      label: '90+ days',
      count: 0,
      amount: 0,
      sharePercent: 0,
    },
  ],
  paymentMethods: [
    { method: 'Cash', count: 10, total: 75000, sharePercent: 60 },
  ],
  billTypes: [
    {
      billType: 'TREATMENT_FEE',
      paidCount: 12,
      paidAmount: 110000,
      unpaidCount: 2,
      unpaidAmount: 14000,
    },
  ],
  expenseBreakdown: [
    {
      category: 'SUPPLIES',
      label: 'Dental Supplies',
      color: '#10b981',
      amount: 24000,
      percentage: 57.1,
    },
  ],
  accounts: [
    {
      id: 'acc-1',
      name: 'Clinic Operating Cash',
      isActive: true,
      isDefault: true,
      openingAmount: 50000,
      currentAmount: 145000,
      periodInflow: 75000,
      periodOutflow: 20000,
    },
  ],
  ledger: [
    {
      id: 101,
      reservationId: 'res-1',
      date: new Date('2026-12-20T09:00:00Z'),
      patientName: 'Elena Alvarez',
      doctorName: 'Dr. Carlo Mendoza',
      billType: 'TREATMENT_FEE',
      paymentMethod: 'Cash',
      accountName: 'Clinic Operating Cash',
      amount: 3500,
      directCost: 900,
      status: 'PAID',
    },
  ],
};

const inventoryFixture: InventoryReportData = {
  clinic: clinicInfo,
  canViewFinance: true,
  summary: {
    totalPhysicalAssetValue: 320000,
    stockValue: 85000,
    peripheralValue: 235000,
    totalStockSkus: 14,
    inStockCount: 10,
    lowStockCount: 3,
    outOfStockCount: 1,
    stockOrdersCount: 2,
    stockOrdersSpend: 18500,
    supplyCostRatio: 14.8,
    totalPeripheralProducts: 6,
    totalPeripheralUnits: 12,
    assignedPeripheralUnits: 9,
    sparePeripheralUnits: 2,
    draftPeripheralUnits: 1,
    clinicalUsageItemsCount: 2,
  },
  stockCategories: [
    {
      category: 'ANTISEPTIC',
      skuCount: 4,
      totalQuantity: 35,
      totalValue: 28000,
      alertCount: 1,
      valueShare: 32.9,
    },
  ],
  stocks: [
    {
      id: 'st-1',
      name: 'Chlorhexidine Rinse',
      sku: 'SKU-CHX-01',
      category: 'ANTISEPTIC',
      status: 'LOW_STOCK',
      quantity: 3,
      unit: 'bottle',
      unitPrice: 450,
      totalValue: 1350,
      vendors: ['MedDent Supply'],
    },
  ],
  vendorOrders: [
    {
      vendorId: 'ven-1',
      vendorName: 'MedDent Supply',
      orderCount: 2,
      totalUnits: 40,
      totalSpend: 18500,
      paidSpend: 18500,
    },
  ],
  clinicalUsage: [
    {
      key: 'COMPONENT:comp-1',
      itemType: 'COMPONENT',
      name: 'Composite Resin A2',
      totalQuantity: 9,
      visitCount: 5,
    },
  ],
  peripherals: [
    {
      id: 'per-1',
      name: 'Ultrasonic Scaler Pro',
      sku: 'PER-USC-01',
      category: 'MAIN_EQUIPMENT',
      quantity: 2,
      unitPrice: 45000,
      totalValue: 90000,
      purchaseDate: new Date('2026-01-10T00:00:00Z'),
      vendorName: 'MedDent Supply',
      assignedUnits: 2,
      spareUnits: 0,
      draftUnits: 0,
    },
  ],
};

const renderReports = (options?: {
  role?: 'owner' | 'admin' | 'doctor' | 'genStaff';
  canViewProviders?: boolean;
  canViewFinance?: boolean;
  canViewPhysicalAsset?: boolean;
  isSelfScoped?: boolean;
  pendingAccess?: boolean;
  initialUrl?: string;
  failClinical?: boolean;
  viewportWidth?: number;
  customTreatments?: ClinicalReportData['treatments'];
  customProviders?: ProvidersReportData;
}) => {
  const role = options?.role ?? 'owner';
  const canViewFinance = options?.canViewFinance ?? role === 'owner';

  const canViewPhysicalAsset =
    options?.canViewPhysicalAsset ?? role !== 'doctor';

  const canViewProviders = options?.canViewProviders ?? role !== 'genStaff';
  const isSelfScoped = options?.isSelfScoped ?? role === 'doctor';
  const viewportWidth = options?.viewportWidth ?? 1280;

  const calledOps: {
    path: string;
    input: z.infer<typeof paginatedInputSchema>;
  }[] = [];

  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: viewportWidth,
  });

  const accessData: ReportAccessData = {
    clinic: clinicInfo,
    role,
    isSelfScoped,
    permissions: {
      canViewClinic: true,
      canViewProviders,
      canViewFinance,
      canViewPhysicalAsset,
    },
  };

  const clinicalData: ClinicalReportData = {
    ...clinicalFixture(canViewFinance),
    ...(options?.customTreatments && { treatments: options.customTreatments }),
  };

  const providersData: ProvidersReportData = options?.customProviders ?? {
    ...providersFixture,
    canViewFinance,
    summary: {
      ...providersFixture.summary,
      averageBilledPerChairHour: canViewFinance
        ? providersFixture.summary.averageBilledPerChairHour
        : null,
    },
    doctors: providersFixture.doctors.map((doctor) => ({
      ...doctor,
      billedTotal: canViewFinance ? doctor.billedTotal : null,
      billedPerChairHour: canViewFinance ? doctor.billedPerChairHour : null,
      collectedTotal: canViewFinance ? doctor.collectedTotal : null,
    })),
  };

  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            const parsedInput = paginatedInputSchema.catch({}).parse(op.input);

            calledOps.push({ path: op.path, input: parsedInput });

            if (op.path === 'staffs.getViewerContext') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    data: {
                      role,
                      staffId: role === 'doctor' ? 'doc-1' : null,
                      staffType: role === 'doctor' ? 'DOCTOR' : null,
                      permissions: {
                        clinic: true,
                        billing: role !== 'doctor',
                        finance: canViewFinance,
                        physicalAsset: canViewPhysicalAsset,
                        staff: role === 'owner' || role === 'admin',
                        treatmentsManage: role === 'owner' || role === 'admin',
                        clinicalRecords: role !== 'genStaff',
                      },
                    },
                  },
                },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getAccess') {
              if (options?.pendingAccess) {
                return;
              }

              observer.next({
                result: { data: { status: 'SUCCESS', data: accessData } },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getClinical') {
              if (options?.failClinical) {
                observer.error(new Error('Database timeout') as never);

                return;
              }

              observer.next({
                result: { data: { status: 'SUCCESS', data: clinicalData } },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getClinicalTreatments') {
              const query = parsedInput.search?.trim().toLowerCase() ?? '';

              const filtered = query
                ? clinicalData.treatments.filter((item) =>
                    item.name.toLowerCase().includes(query),
                  )
                : clinicalData.treatments;

              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    canViewFinance,
                    ...paginateArray(
                      filtered,
                      parsedInput.page,
                      parsedInput.perPage,
                      parsedInput.excludeTotalCount,
                    ),
                  },
                },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getPatients') {
              observer.next({
                result: { data: { status: 'SUCCESS', data: patientsFixture } },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getPatientsRegistry') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    ...paginateArray(
                      patientsFixture.patients,
                      parsedInput.page,
                      parsedInput.perPage,
                      parsedInput.excludeTotalCount,
                    ),
                  },
                },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getProviders') {
              observer.next({
                result: {
                  data: { status: 'SUCCESS', data: providersData },
                },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getProviderDoctors') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    canViewFinance,
                    ...paginateArray(
                      providersData.doctors,
                      parsedInput.page,
                      parsedInput.perPage,
                      parsedInput.excludeTotalCount,
                    ),
                  },
                },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getFinancial') {
              observer.next({
                result: {
                  data: { status: 'SUCCESS', data: financialFixture },
                },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getFinancialLedger') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    ...paginateArray(
                      financialFixture.ledger,
                      parsedInput.page,
                      parsedInput.perPage,
                      parsedInput.excludeTotalCount,
                    ),
                  },
                },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getInventory') {
              observer.next({
                result: {
                  data: { status: 'SUCCESS', data: inventoryFixture },
                },
              });
              observer.complete();

              return;
            }

            if (op.path === 'reports.getInventoryStocks') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    ...paginateArray(
                      inventoryFixture.stocks,
                      parsedInput.page,
                      parsedInput.perPage,
                      parsedInput.excludeTotalCount,
                    ),
                  },
                },
              });
              observer.complete();

              return;
            }

            observer.complete();
          }),
    ],
  });

  const rootRoute = createRootRoute();

  const reportsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/reports',
    component: Reports,
  });

  const initialUrl = options?.initialUrl ?? '/reports';

  const searchParams = initialUrl.includes('?')
    ? initialUrl.slice(initialUrl.indexOf('?'))
    : '';

  const router = createRouter({
    routeTree: rootRoute.addChildren([reportsRoute]),
    history: createMemoryHistory({ initialEntries: [initialUrl] }),
  });

  render(
    <NuqsTestingAdapter searchParams={searchParams}>
      <QueryClientProvider client={client}>
        <TRPCProvider queryClient={client} trpcClient={trpcClient}>
          <RouterProvider router={router} />
        </TRPCProvider>
      </QueryClientProvider>
    </NuqsTestingAdapter>,
  );

  return { calledOps };
};

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Reports page', () => {
  it('renders all 5 tabs for owner/admin and switches between clinical, patient, provider, financial, and inventory data', async () => {
    const { calledOps } = renderReports({
      canViewFinance: true,
      canViewPhysicalAsset: true,
    });

    expect(
      (await screen.findAllByText('Oral Prophylaxis')).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText('Dental Caries')).toBeTruthy();
    expect(screen.getByText('80.0%')).toBeTruthy();
    expect(screen.getByText('12.5%')).toBeTruthy();

    fireEvent.click(
      screen.getByRole('tab', { name: /Patients & Oral Health/i }),
    );
    expect(await screen.findByText('Penicillin')).toBeTruthy();
    expect(screen.getAllByText('Elena Alvarez').length).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole('tab', { name: /Providers & Operatories/i }),
    );
    expect(
      (await screen.findAllByText('Dr. Carlo Mendoza')).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText('PRC Dental License')).toBeTruthy();
    expect(screen.getByText('₱2,612.24')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Financial & Billing/i }));
    const revenueMetric = await screen.findByText('₱125K');

    fireEvent.focus(revenueMetric);
    expect((await screen.findByRole('tooltip')).textContent).toBe('₱125,000');
    expect(screen.getByText('Balance due aging (A/R)')).toBeTruthy();
    expect(screen.getByText('0-30 days')).toBeTruthy();
    expect(screen.getByText(/89\.6% collected/i)).toBeTruthy();
    expect(screen.getAllByText('Clinic Operating Cash').length).toBeGreaterThan(
      0,
    );

    fireEvent.click(screen.getByRole('tab', { name: /Supplies & Assets/i }));
    expect(await screen.findByText('Chlorhexidine Rinse')).toBeTruthy();
    expect(screen.getByText('Composite Resin A2')).toBeTruthy();
    expect(screen.getByText(/14\.8% of revenue/i)).toBeTruthy();

    const stockCall = calledOps.find(
      (entry) => entry.path === 'reports.getInventoryStocks',
    );

    expect(stockCall?.input.status).toBe('ALERTS');
  });

  it('hides financial and inventory tabs and all monetary figures for doctors across tabs and exports', async () => {
    const { calledOps } = renderReports({
      role: 'doctor',
      canViewFinance: false,
      canViewPhysicalAsset: false,
      canViewProviders: true,
      initialUrl: '/reports?tab=financial',
    });

    expect(
      (await screen.findAllByText('Oral Prophylaxis')).length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByRole('tab', { name: /Financial & Billing/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('tab', { name: /Supplies & Assets/i }),
    ).toBeNull();
    expect(document.body.textContent).not.toContain('₱');
    expect(
      calledOps.some((entry) => entry.path === 'reports.getFinancial'),
    ).toBe(false);

    fireEvent.click(
      screen.getByRole('tab', { name: /Providers & Operatories/i }),
    );
    expect(
      (await screen.findAllByText('Dr. Carlo Mendoza')).length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByRole('link', { name: 'Dr. Carlo Mendoza' }),
    ).toBeNull();
    expect(screen.queryByText(/Billed \/ Chair Hr/i)).toBeNull();
    expect(document.body.textContent).not.toContain('₱');

    const clinicalExport = JSON.stringify(
      buildClinicalReportDocument(
        clinicalFixture(true),
        'Nov 25 - Dec 24, 2026',
        new Date('2026-12-24T00:00:00Z'),
        false,
      ),
    );

    expect(clinicalExport).not.toContain('Billed');
    expect(clinicalExport).not.toContain('Collected');
    expect(clinicalExport).not.toContain('₱');

    const providersExport = JSON.stringify(
      buildProvidersReportDocument(
        providersFixture,
        'Nov 25 - Dec 24, 2026',
        new Date('2026-12-24T00:00:00Z'),
        false,
      ),
    );

    expect(providersExport).not.toContain('Billed');
    expect(providersExport).not.toContain('₱');
  });

  it('does not flash forbidden tabs or monetary figures while doctor report access is loading', async () => {
    const { calledOps } = renderReports({
      role: 'doctor',
      pendingAccess: true,
      initialUrl: '/reports?tab=financial',
    });

    await waitFor(() => {
      expect(
        calledOps.some((entry) => entry.path === 'reports.getAccess'),
      ).toBe(true);
    });

    expect(
      screen.queryByRole('tab', { name: /Financial & Billing/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('tab', { name: /Supplies & Assets/i }),
    ).toBeNull();
    expect(document.body.textContent).not.toContain('₱');
    expect(
      calledOps.some((entry) => entry.path === 'reports.getFinancial'),
    ).toBe(false);
    expect(
      calledOps.some((entry) => entry.path === 'reports.getInventory'),
    ).toBe(false);
  });

  it('restricts genStaff tabs to Clinical, Patients, and Inventory and ignores ?tab=providers', async () => {
    const { calledOps } = renderReports({
      role: 'genStaff',
      canViewProviders: false,
      canViewFinance: false,
      canViewPhysicalAsset: true,
      initialUrl: '/reports?tab=providers',
    });

    expect(
      (await screen.findAllByText('Oral Prophylaxis')).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole('tab', { name: /Clinical & Treatments/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole('tab', { name: /Patients & Oral Health/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole('tab', { name: /Supplies & Assets/i }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('tab', { name: /Providers & Operatories/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('tab', { name: /Financial & Billing/i }),
    ).toBeNull();
    expect(
      calledOps.some((entry) => entry.path === 'reports.getProviders'),
    ).toBe(false);
    expect(
      calledOps.some((entry) => entry.path === 'reports.getProviderDoctors'),
    ).toBe(false);
  });

  it('filters treatments via server query and downloads a real .xlsx file when Export Excel is clicked', async () => {
    const blobs: Blob[] = [];

    const createObjectURL = vi.fn((blob: Blob) => {
      blobs.push(blob);

      return 'blob:mock-xlsx';
    });

    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL,
      revokeObjectURL,
    });

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    renderReports();

    expect(
      (await screen.findAllByRole('link', { name: 'Oral Prophylaxis' })).length,
    ).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText('Search treatments'), {
      target: { value: 'Whitening' },
    });

    await waitFor(() => {
      expect(
        screen.queryAllByRole('link', { name: 'Oral Prophylaxis' }),
      ).toHaveLength(0);
      expect(
        screen.queryAllByRole('link', { name: 'Teeth Whitening' }).length,
      ).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('button', { name: /Export Excel/i }));

    await waitFor(() => {
      expect(createObjectURL).toHaveBeenCalledTimes(1);
    });

    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(blobs[0]?.type).toBe(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    clickSpy.mockRestore();
  });

  it('uses desktop Paginate on wide viewports and requests page 2 from the server', async () => {
    const extraTreatments = Array.from({ length: 12 }, (_, idx) => ({
      id: `treat-page-${idx + 1}`,
      name: `Paginated Treatment ${String(idx + 1).padStart(2, '0')}`,
      category: 'MEDICAL_SERVICE' as const,
      visitType: 'SINGLE_VISIT' as const,
      totalVisits: 20 - idx,
      completedVisits: 18 - idx,
      cancelledVisits: 1,
      noShowVisits: 0,
      completionRate: 90,
      proposedServices: 5,
      approvedServices: 4,
      acceptanceRate: 80,
      averageDurationMinutes: 45,
      averageRating: 4.8,
      ratingCount: 3,
      billedTotal: 5000,
      collectedTotal: 5000,
    }));

    const { calledOps } = renderReports({
      viewportWidth: 1280,
      customTreatments: extraTreatments,
    });

    expect(
      await screen.findByRole('link', { name: 'Paginated Treatment 01' }),
    ).toBeTruthy();
    expect(screen.queryByText('Paginated Treatment 11')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Go to next page' }));

    expect(
      await screen.findByRole('link', { name: 'Paginated Treatment 11' }),
    ).toBeTruthy();
    expect(screen.queryByText('Paginated Treatment 01')).toBeNull();

    const treatmentRequests = calledOps.filter(
      (entry) => entry.path === 'reports.getClinicalTreatments',
    );

    expect(treatmentRequests.some((entry) => entry.input.page === 2)).toBe(
      true,
    );
  });

  it('uses mobile infinite query with excludeTotalCount on narrow viewports instead of Paginate', async () => {
    const { calledOps } = renderReports({ viewportWidth: 375 });

    expect(
      await screen.findByRole('link', { name: 'Oral Prophylaxis' }),
    ).toBeTruthy();
    expect(screen.getAllByText('Nothing follows').length).toBeGreaterThan(0);
    expect(
      screen.queryByRole('button', { name: 'Go to next page' }),
    ).toBeNull();

    const infiniteCall = calledOps.find(
      (entry) => entry.path === 'reports.getClinicalTreatments',
    );

    expect(infiniteCall?.input.excludeTotalCount).toBe(true);
  });

  it('renders an alert with a Retry action when the clinical report fails to load', async () => {
    const { calledOps } = renderReports({ failClinical: true });

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(
      screen.getByText(
        /Could not load clinical and treatment metrics for this date range/i,
      ),
    ).toBeTruthy();

    const beforeCount = calledOps.filter(
      (entry) => entry.path === 'reports.getClinical',
    ).length;

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      const afterCount = calledOps.filter(
        (entry) => entry.path === 'reports.getClinical',
      ).length;

      expect(afterCount).toBeGreaterThan(beforeCount);
    });
  });
});
