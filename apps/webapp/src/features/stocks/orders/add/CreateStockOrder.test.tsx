import type { AppRouter } from '@repo/domain/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { createTRPCClient } from '@trpc/client';
import { observable } from '@trpc/server/observable';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { TRPCProvider } from '@/lib/trpc';

import CreateStockOrder from './CreateStockOrder';

const STOCK_ID = '11111111-1111-4111-8111-111111111111';
const VENDOR_ALPHA_ID = '22222222-2222-4222-8222-222222222222';
const VENDOR_BETA_ID = '33333333-3333-4333-8333-333333333333';

const VENDORS = [
  {
    id: VENDOR_ALPHA_ID,
    name: 'Alpha Dental Supply',
    shortName: 'ALPHA',
    contactPerson: 'Alice',
    contactNumber: '555-0100',
    email: 'alpha@example.com',
    address: '100 Alpha Rd',
  },
  {
    id: VENDOR_BETA_ID,
    name: 'Beta Med Corp',
    shortName: 'BETA',
    contactPerson: 'Bob',
    contactNumber: '555-0200',
    email: 'beta@example.com',
    address: '200 Beta Ave',
  },
];

const createStockOrderSearchSchema = z.object({
  stockId: z.string().uuid().optional().catch(undefined),
});

type MockStockConfig = {
  preferredVendorId: string | null;
  vendors: typeof VENDORS;
};

const renderCreateStockOrder = (
  initialEntry: string,
  stockConfig: MockStockConfig,
) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            if (op.path === 'stocks.getStockVendors') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    data: VENDORS,
                  },
                },
              });
            } else if (op.path === 'stocks.getStock') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    data: {
                      id: STOCK_ID,
                      name: 'Azithromycin 500mg Tablet',
                      sku: 'STK-AZI-500',
                      category: 'ANTIBIOTIC',
                      unit: 'tablet',
                      unitPrice: 45,
                      quantity: 0,
                      status: 'OUT_OF_STOCK',
                      file: null,
                      vendors: stockConfig.vendors,
                      preferredVendorId: stockConfig.preferredVendorId,
                    },
                  },
                },
              });
            }

            observer.complete();
          }),
    ],
  });

  const rootRoute = createRootRoute();

  const orderRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/stocks/orders/new',
    validateSearch: createStockOrderSearchSchema,
    component: CreateStockOrder,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([orderRoute]),
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  });

  render(
    <QueryClientProvider client={client}>
      <TRPCProvider queryClient={client} trpcClient={trpcClient}>
        <RouterProvider router={router} />
      </TRPCProvider>
    </QueryClientProvider>,
  );
};

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    'IntersectionObserver',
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

describe('CreateStockOrder prefill', () => {
  it('prefills the item and selects the highest order vendor first', async () => {
    renderCreateStockOrder(`/stocks/orders/new?stockId=${STOCK_ID}`, {
      preferredVendorId: VENDOR_BETA_ID,
      vendors: [VENDORS[0], VENDORS[1]],
    });

    expect(await screen.findByText('Azithromycin 500mg Tablet')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('200 Beta Ave')).toBeTruthy();
    });
  });

  it('falls back to the first linked vendor when there are no prior orders', async () => {
    renderCreateStockOrder(`/stocks/orders/new?stockId=${STOCK_ID}`, {
      preferredVendorId: null,
      vendors: [VENDORS[1]],
    });

    expect(await screen.findByText('Azithromycin 500mg Tablet')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('200 Beta Ave')).toBeTruthy();
    });
  });

  it('falls back to the first available vendor when the stock has no linked vendors', async () => {
    renderCreateStockOrder(`/stocks/orders/new?stockId=${STOCK_ID}`, {
      preferredVendorId: null,
      vendors: [],
    });

    expect(await screen.findByText('Azithromycin 500mg Tablet')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('100 Alpha Rd')).toBeTruthy();
    });
  });
});
