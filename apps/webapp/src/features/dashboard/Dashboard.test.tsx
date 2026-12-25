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

import type { DashboardOverview } from './__types';
import Dashboard from './Dashboard';

const requestSchema = z.object({
  from: z.date(),
  until: z.date(),
  timeZone: z.string(),
});

const buildOverview = (canViewFinance: boolean): DashboardOverview => ({
  viewerName: 'Maria Santos',
  canViewFinance,
  finance: canViewFinance
    ? {
        granularity: 'month',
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
        status: 'LOW_STOCK',
        unit: 'syringe',
      },
    ],
  },
});

const renderDashboard = (canViewFinance = true) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const requests: z.infer<typeof requestSchema>[] = [];

  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            const parsed = requestSchema.parse(op.input);
            requests.push(parsed);
            observer.next({
              result: {
                data: {
                  status: 'SUCCESS',
                  data: buildOverview(canViewFinance),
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
  it('loads backend metrics and refetches when selecting a global date range preset', async () => {
    const { requests } = renderDashboard(true);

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

  it('hides finance charts when the user lacks finance access', async () => {
    renderDashboard(false);

    expect(await screen.findByText('Oral Prophylaxis')).toBeTruthy();
    expect(screen.getByText('Stock Availability')).toBeTruthy();
    expect(screen.queryByText('Cashflow')).toBeNull();
    expect(screen.queryByText('Expenses')).toBeNull();
    expect(screen.queryByText('Income & Expense')).toBeNull();
  });
});
