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
import dayjs from 'dayjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { TRPCProvider } from '@/lib/trpc';

import type { DashboardDoctorOverview } from './__types';
import Dashboard from './Dashboard';

const requestSchema = z.object({
  from: z.date(),
  until: z.date(),
  timeZone: z.string(),
});

type Role = 'owner' | 'admin' | 'doctor' | 'genStaff';

const buildViewerContext = (role: Role) => ({
  role,
  staffId: role === 'doctor' ? 'staff-doc-1' : null,
  staffType: role === 'doctor' ? 'DOCTOR' : null,
  permissions: {
    clinic: true,
    billing: role !== 'doctor',
    finance: role === 'owner' || role === 'admin',
    physicalAsset: role !== 'doctor',
    staff: role === 'owner' || role === 'admin',
    treatmentsManage: role === 'owner' || role === 'admin',
    clinicalRecords: role !== 'genStaff',
  },
});

const buildClinicOverview = (role: 'owner' | 'genStaff') => {
  const canViewFinance = role === 'owner';

  return {
    viewerName: 'Maria Santos',
    role,
    canViewFinance,
    canViewPhysicalAsset: true,
    finance: canViewFinance
      ? {
          granularity: 'month' as const,
          liquidBalance: 95000,
          cashflow: {
            totalNetCashflow: 42000,
            previousNetCashflow: 35000,
            changePercent: 20,
            series: [
              {
                key: '2026-11-01',
                label: 'NOV',
                rangeLabel: 'November 2026',
                income: 30000,
                expense: 10000,
                net: 20000,
              },
              {
                key: '2026-12-01',
                label: 'DEC',
                rangeLabel: 'December 2026',
                income: 32000,
                expense: 10000,
                net: 22000,
              },
            ],
          },
          incomeExpense: {
            totalIncome: 62000,
            previousIncome: 50000,
            incomeChangePercent: 24,
            totalExpense: 20000,
            previousExpense: 15000,
            expenseChangePercent: 33.33,
            series: [
              {
                key: '2026-11-01',
                label: 'NOV',
                rangeLabel: 'November 2026',
                income: 30000,
                expense: 10000,
                net: 20000,
              },
              {
                key: '2026-12-01',
                label: 'DEC',
                rangeLabel: 'December 2026',
                income: 32000,
                expense: 10000,
                net: 22000,
              },
            ],
          },
          expenses: {
            totalExpense: 20000,
            breakdown: [
              {
                category: 'RENT',
                label: 'Rent & Lease',
                color: '#0ea5e9',
                amount: 12000,
                percentage: 60,
              },
              {
                category: 'STOCK_ORDERS',
                label: 'Stock Orders',
                color: '#4258eb',
                amount: 8000,
                percentage: 40,
              },
            ],
            topExpenses: [
              {
                category: 'RENT',
                label: 'Rent & Lease',
                color: '#0ea5e9',
                amount: 12000,
                percentage: 60,
              },
              {
                category: 'STOCK_ORDERS',
                label: 'Stock Orders',
                color: '#4258eb',
                amount: 8000,
                percentage: 40,
              },
            ],
          },
        }
      : null,
    patients: {
      newPatients: 14,
      newPatientsPercent: 35,
      returningPatients: 26,
      returningPatientsPercent: 65,
    },
    popularTreatments: [
      {
        id: 'treat-1',
        name: 'Oral Prophylaxis',
        bookingsCount: 18,
        averageRating: 4.8,
        ratingCount: 12,
      },
    ],
    stockAvailability: {
      totalAsset: 84500,
      totalProduct: 32,
      inStockCount: 25,
      lowStockCount: 5,
      outOfStockCount: 2,
      availablePercent: 78.1,
      lowStockPercent: 15.6,
      outOfStockPercent: 6.3,
      lowStockItems: [
        {
          id: 'stock-1',
          name: 'Composite Resin',
          quantity: 2,
          status: 'LOW_STOCK' as const,
          unit: 'syringe',
        },
      ],
    },
    doctorOverview: null,
  };
};

const buildDoctorOverviewPayload = (
  overrides?: Partial<DashboardDoctorOverview>,
) => {
  const todayMorning = new Date(2026, 11, 26, 9, 0);
  const todayMorningEnd = new Date(2026, 11, 26, 9, 45);
  const yesterdayVisit = new Date(2026, 11, 25, 14, 0);
  const yesterdayVisitEnd = new Date(2026, 11, 25, 14, 30);

  const doctorOverview: DashboardDoctorOverview = {
    hasLinkedStaff: true,
    todayQueue: [
      {
        reservationId: 'res-queue-1',
        startTime: todayMorning,
        endTime: todayMorningEnd,
        duration: 45,
        status: 'ENCOUNTER',
        patientId: 'pat-1',
        patientFirstName: 'Clara',
        patientLastName: 'Reyes',
        patientAvatarUrl: null,
        treatmentId: 'treat-1',
        treatmentName: 'Root Canal Therapy',
        peripheralSetName: 'Operatory 1',
        hasCheckup: true,
        hasCheckupDraft: false,
        hasRecord: false,
        hasRecordDraft: true,
        allergies: ['Latex'],
        particularSickness: ['Heart disease'],
      },
    ],
    pendingDocumentation: {
      totalCount: 3,
      items: [
        {
          reservationId: 'res-draft-record',
          startTime: todayMorning,
          endTime: todayMorningEnd,
          reservationStatus: 'ENCOUNTER',
          patientId: 'pat-1',
          patientFirstName: 'Clara',
          patientLastName: 'Reyes',
          patientAvatarUrl: null,
          treatmentName: 'Root Canal Therapy',
          kind: 'record_draft',
          resume: 'record',
        },
        {
          reservationId: 'res-draft-checkup',
          startTime: yesterdayVisit,
          endTime: yesterdayVisitEnd,
          reservationStatus: 'PENDING',
          patientId: 'pat-2',
          patientFirstName: 'Marco',
          patientLastName: 'Diaz',
          patientAvatarUrl: null,
          treatmentName: 'Composite Filling',
          kind: 'checkup_draft',
          resume: 'checkup',
        },
        {
          reservationId: 'res-missing-record',
          startTime: yesterdayVisit,
          endTime: yesterdayVisitEnd,
          reservationStatus: 'DONE',
          patientId: 'pat-3',
          patientFirstName: 'Bea',
          patientLastName: 'Lim',
          patientAvatarUrl: null,
          treatmentName: 'Dental Extraction',
          kind: 'missing_record',
          resume: 'record',
        },
      ],
    },
    clinicalSnapshot: {
      totalVisits: 12,
      completedVisits: 9,
      uniquePatientsSeen: 7,
      completionRate: 75,
      caseAcceptanceRate: 66.7,
      approvedServicesCount: 2,
      proposedServicesCount: 3,
      cancelledCount: 1,
      noShowCount: 2,
      cancelledOrNoShowCount: 3,
    },
    upcomingDaysOff: [
      {
        id: 'dayoff-1',
        name: 'Dental Conference',
        from: new Date(2026, 11, 29),
        to: new Date(2026, 11, 30),
        repeat: true,
      },
    ],
    certificationAlerts: [
      {
        id: 'cert-1',
        name: 'PRC License',
        issuer: 'PRC',
        issueDate: new Date(2023, 0, 1),
        expiryDate: new Date(2026, 11, 20),
        credentialId: 'PRC-101',
        credentialUrl: 'https://example.com/prc',
        status: 'EXPIRED',
        daysUntilExpiry: -6,
      },
      {
        id: 'cert-2',
        name: 'BLS Certification',
        issuer: 'Red Cross',
        issueDate: new Date(2025, 0, 15),
        expiryDate: new Date(2027, 0, 10),
        credentialId: null,
        credentialUrl: null,
        status: 'EXPIRING_SOON',
        daysUntilExpiry: 15,
      },
    ],
    ...overrides,
  };

  return {
    viewerName: 'Dr. Rafael Santos',
    role: 'doctor' as const,
    canViewFinance: false,
    canViewPhysicalAsset: false,
    finance: null,
    patients: null,
    popularTreatments: [],
    stockAvailability: null,
    doctorOverview,
  };
};

type RenderOptions = {
  role: Role;
  overviewPending?: boolean;
  viewerPending?: boolean;
  doctorOverrides?: Partial<DashboardDoctorOverview>;
};

const renderDashboard = ({
  role,
  overviewPending = false,
  viewerPending = false,
  doctorOverrides,
}: RenderOptions) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const requests: z.infer<typeof requestSchema>[] = [];

  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            if (op.path === 'staffs.getViewerContext') {
              if (viewerPending) return;

              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    data: buildViewerContext(role),
                    count: 1,
                    endCursor: null,
                  },
                },
              });
              observer.complete();

              return;
            }

            const parsed = requestSchema.parse(op.input);
            requests.push(parsed);

            if (overviewPending) return;

            const payload =
              role === 'doctor'
                ? buildDoctorOverviewPayload(doctorOverrides)
                : buildClinicOverview(
                    role === 'genStaff' ? 'genStaff' : 'owner',
                  );

            observer.next({
              result: {
                data: {
                  status: 'SUCCESS',
                  data: payload,
                },
              },
            });
            observer.complete();
          }),
    ],
  });

  const rootRoute = createRootRoute();

  const dashboardRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/dashboard',
    component: Dashboard,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([dashboardRoute]),
    history: createMemoryHistory({ initialEntries: ['/dashboard'] }),
  });

  render(
    <QueryClientProvider client={client}>
      <TRPCProvider queryClient={client} trpcClient={trpcClient}>
        <RouterProvider router={router} />
      </TRPCProvider>
    </QueryClientProvider>,
  );

  return { requests };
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

describe('Dashboard', () => {
  it('loads backend metrics for owner and refetches when selecting a global date range preset', async () => {
    const { requests } = renderDashboard({ role: 'owner' });

    expect(await screen.findByText('Oral Prophylaxis')).toBeTruthy();
    expect(screen.getByText(/Maria!/)).toBeTruthy();
    expect(screen.getByText('₱42K')).toBeTruthy();
    expect(screen.getByText('₱84.5K')).toBeTruthy();
    expect(screen.getByText('Composite Resin')).toBeTruthy();

    fireEvent.focus(screen.getByText('₱42K'));
    expect((await screen.findByRole('tooltip')).textContent).toBe('₱42,000');

    fireEvent.click(screen.getByRole('button', { name: 'Income & Expense' }));
    expect(screen.getByText('₱62K')).toBeTruthy();
    expect(screen.getByText('Total Income')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Cashflow' }));
    expect(screen.getByText('₱42K')).toBeTruthy();

    const viewAllLink = screen.getByRole('link', { name: 'View all' });

    const viewAllUrl = new URL(
      viewAllLink.getAttribute('href') ?? '',
      'http://localhost',
    );

    expect(viewAllUrl.pathname).toBe('/stocks');
    expect(JSON.parse(viewAllUrl.searchParams.get('statusIn') ?? '[]')).toEqual(
      ['LOW_STOCK', 'OUT_OF_STOCK'],
    );

    const orderLink = screen.getByRole('link', { name: 'Order' });

    const orderUrl = new URL(
      orderLink.getAttribute('href') ?? '',
      'http://localhost',
    );

    expect(orderUrl.pathname).toBe('/stocks/orders/new');
    expect(orderUrl.searchParams.get('stockId')).toBe('stock-1');
    expect(screen.queryByText('Last 3 months')).toBeNull();
    expect(screen.queryByText(/John!/)).toBeNull();
    expect(requests).toHaveLength(1);

    fireEvent.click(screen.getByLabelText('Dashboard date range'));
    fireEvent.click(screen.getByLabelText('Select Last 7 days'));

    await waitFor(() => {
      expect(requests).toHaveLength(2);
    });

    const expectedFrom = dayjs()
      .startOf('day')
      .subtract(6, 'day')
      .toDate()
      .getTime();

    const expectedUntil = dayjs()
      .startOf('day')
      .add(1, 'day')
      .toDate()
      .getTime();

    expect(requests[1]?.from.getTime()).toBe(expectedFrom);
    expect(requests[1]?.until.getTime()).toBe(expectedUntil);

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));

    await waitFor(() => {
      expect(requests).toHaveLength(3);
    });
  });

  it('hides finance charts while keeping stock availability for genStaff', async () => {
    renderDashboard({ role: 'genStaff' });

    expect(await screen.findByText('Oral Prophylaxis')).toBeTruthy();
    expect(screen.getByText('Stock Availability')).toBeTruthy();
    expect(screen.queryByText('Cashflow')).toBeNull();
    expect(screen.queryByText('Expenses')).toBeNull();
    expect(screen.queryByText('Income & Expense')).toBeNull();
  });

  it('renders chairside doctor dashboard with clinical metrics, deep links, and zero money or stock', async () => {
    renderDashboard({ role: 'doctor' });

    expect(await screen.findByText(/Dr\. Rafael!/)).toBeTruthy();
    expect(screen.queryByText(/Good .*, Dr\.!/)).toBeNull();

    expect(document.body.textContent ?? '').not.toContain('₱');
    expect(screen.queryByText('Cashflow')).toBeNull();
    expect(screen.queryByText('Expenses')).toBeNull();
    expect(screen.queryByText('Stock Availability')).toBeNull();
    expect(screen.queryByText('Total Asset')).toBeNull();

    expect(screen.getByText('My Clinical Snapshot')).toBeTruthy();
    expect(screen.getByText('75.0%')).toBeTruthy();
    expect(screen.getByText('66.7%')).toBeTruthy();
    expect(screen.getByText('2/3 approved')).toBeTruthy();
    expect(screen.getByText('1 cancelled · 2 no-show')).toBeTruthy();

    const clinicalReportLink = screen.getByRole('link', {
      name: 'Clinical report',
    });

    const reportUrl = new URL(
      clinicalReportLink.getAttribute('href') ?? '',
      'http://localhost',
    );

    expect(reportUrl.pathname).toBe('/reports');
    expect(reportUrl.searchParams.get('tab')).toBe('clinical');

    expect(screen.getByText("Today's Queue")).toBeTruthy();
    expect(screen.getByText('Operatory 1')).toBeTruthy();
    expect(screen.getByText('Allergy: Latex')).toBeTruthy();
    expect(screen.getByText('Heart disease')).toBeTruthy();

    const openVisitLink = screen.getByRole('link', { name: 'Open visit' });

    const queueUrl = new URL(
      openVisitLink.getAttribute('href') ?? '',
      'http://localhost',
    );

    expect(queueUrl.pathname).toBe('/reservations');
    expect(queueUrl.searchParams.get('date')).toBe('2026-12-26');
    expect(queueUrl.searchParams.get('reservationId')).toBe('res-queue-1');
    expect(queueUrl.searchParams.get('resume')).toBeNull();

    expect(screen.getByText('Pending Documentation')).toBeTruthy();

    const resumeRecordLink = screen.getByRole('link', {
      name: 'Resume record',
    });

    const recordUrl = new URL(
      resumeRecordLink.getAttribute('href') ?? '',
      'http://localhost',
    );

    expect(recordUrl.pathname).toBe('/reservations');
    expect(recordUrl.searchParams.get('date')).toBe('2026-12-26');
    expect(recordUrl.searchParams.get('reservationId')).toBe(
      'res-draft-record',
    );
    expect(recordUrl.searchParams.get('resume')).toBe('record');

    const resumeCheckupLink = screen.getByRole('link', {
      name: 'Resume checkup',
    });

    const checkupUrl = new URL(
      resumeCheckupLink.getAttribute('href') ?? '',
      'http://localhost',
    );

    expect(checkupUrl.pathname).toBe('/reservations');
    expect(checkupUrl.searchParams.get('date')).toBe('2026-12-25');
    expect(checkupUrl.searchParams.get('reservationId')).toBe(
      'res-draft-checkup',
    );
    expect(checkupUrl.searchParams.get('resume')).toBe('checkup');

    const completeRecordLink = screen.getByRole('link', {
      name: 'Complete record',
    });

    const missingRecordUrl = new URL(
      completeRecordLink.getAttribute('href') ?? '',
      'http://localhost',
    );

    expect(missingRecordUrl.pathname).toBe('/reservations');
    expect(missingRecordUrl.searchParams.get('date')).toBe('2026-12-25');
    expect(missingRecordUrl.searchParams.get('reservationId')).toBe(
      'res-missing-record',
    );
    expect(missingRecordUrl.searchParams.get('resume')).toBe('record');

    expect(screen.getByText('Dental Conference')).toBeTruthy();
    expect(screen.getByText('Recurring')).toBeTruthy();
    expect(screen.getByText('PRC License')).toBeTruthy();
    expect(screen.getByText('Expired 6d ago')).toBeTruthy();
    expect(screen.getByText('BLS Certification')).toBeTruthy();
    expect(screen.getByText('Expires in 15d')).toBeTruthy();

    const profileLink = screen.getByRole('link', { name: 'My profile' });
    expect(profileLink.getAttribute('href')).toBe('/my-profile');
  });

  it('never renders finance or stock shells while doctor dashboard is loading', async () => {
    renderDashboard({ role: 'doctor', overviewPending: true });

    expect(await screen.findByText('My Clinical Snapshot')).toBeTruthy();
    expect(screen.getByText("Today's Queue")).toBeTruthy();
    expect(screen.getByText('Pending Documentation')).toBeTruthy();
    expect(screen.getByText('Schedule & License Alerts')).toBeTruthy();
    expect(document.body.textContent ?? '').not.toContain('₱');
    expect(screen.queryByText('Cashflow')).toBeNull();
    expect(screen.queryByText('Expenses')).toBeNull();
    expect(screen.queryByText('Stock Availability')).toBeNull();
  });

  it('never flashes finance or stock shells while viewer context is still loading', async () => {
    renderDashboard({
      role: 'doctor',
      viewerPending: true,
      overviewPending: true,
    });

    expect(await screen.findByText('Patients')).toBeTruthy();
    expect(screen.queryByText('Cashflow')).toBeNull();
    expect(screen.queryByText('Expenses')).toBeNull();
    expect(screen.queryByText('Stock Availability')).toBeNull();
    expect(document.body.textContent ?? '').not.toContain('₱');
  });
});
