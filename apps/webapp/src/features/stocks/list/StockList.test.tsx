import type { AppRouter } from '@repo/domain/server';
import { stockStatusSchema } from '@repo/schemas';
import { SidebarProvider } from '@repo/ui/components';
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
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { TRPCProvider } from '@/lib/trpc';

import StockList from './StockList';

const stocksSearchSchema = z.object({
  statusIn: z
    .union([z.array(stockStatusSchema), stockStatusSchema])
    .transform((value) => {
      const items = Array.isArray(value) ? value : [value];
      const unique = [...new Set(items)];

      return unique.length > 0 ? unique : undefined;
    })
    .optional()
    .catch(undefined),
});

const getStocksInputSchema = z.object({
  statusIn: z.array(stockStatusSchema).optional(),
});

const renderStockList = (initialEntry: string) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const getStocksInputs: Array<z.infer<typeof getStocksInputSchema>> = [];

  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            if (op.path === 'stocks.getStocks') {
              getStocksInputs.push(getStocksInputSchema.parse(op.input));
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    data: [],
                    count: 0,
                    hasNextPage: false,
                    hasPrevPage: false,
                  },
                },
              });
            } else if (op.path === 'stocks.getStockMetrics') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    data: {
                      totalStocks: 21,
                      totalInventoryValue: 44083,
                      inStockCount: 14,
                      lowStockCount: 5,
                      outOfStockCount: 2,
                    },
                  },
                },
              });
            } else if (op.path === 'stocks.getStockVendors') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    data: [],
                  },
                },
              });
            }

            observer.complete();
          }),
    ],
  });

  const rootRoute = createRootRoute();

  const stocksRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/stocks',
    validateSearch: stocksSearchSchema,
    component: StockList,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([stocksRoute]),
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  });

  render(
    <QueryClientProvider client={client}>
      <TRPCProvider queryClient={client} trpcClient={trpcClient}>
        <SidebarProvider>
          <RouterProvider router={router} />
        </SidebarProvider>
      </TRPCProvider>
    </QueryClientProvider>,
  );

  return { getStocksInputs, router };
};

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  Object.defineProperty(HTMLElement.prototype, 'scrollTo', {
    configurable: true,
    value: vi.fn(),
  });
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

describe('StockList URL status filter', () => {
  it('applies statusIn from URL search params and clears URL when reset', async () => {
    const initialSearch = encodeURIComponent(
      JSON.stringify(['LOW_STOCK', 'OUT_OF_STOCK']),
    );

    const { getStocksInputs, router } = renderStockList(
      `/stocks?statusIn=${initialSearch}`,
    );

    await waitFor(() => {
      expect(getStocksInputs.length).toBeGreaterThanOrEqual(1);
    });

    expect(getStocksInputs[0]?.statusIn).toEqual(['LOW_STOCK', 'OUT_OF_STOCK']);

    fireEvent.click(screen.getByRole('button', { name: /filter/i }));

    const lowStockCheckbox = await screen.findByLabelText('Low Stock');
    const outOfStockCheckbox = screen.getByLabelText('Out of Stock');
    const inStockCheckbox = screen.getByLabelText('In Stock');

    expect(lowStockCheckbox.getAttribute('aria-checked')).toBe('true');
    expect(outOfStockCheckbox.getAttribute('aria-checked')).toBe('true');
    expect(inStockCheckbox.getAttribute('aria-checked')).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));

    await waitFor(() => {
      expect(router.state.location.search).toEqual({});
    });

    await waitFor(() => {
      const lastCall = getStocksInputs.at(-1);
      expect(lastCall?.statusIn).toBeUndefined();
    });
  });
});
