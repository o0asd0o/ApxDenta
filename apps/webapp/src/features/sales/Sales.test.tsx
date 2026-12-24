import type { AppRouter } from '@repo/domain/server';
import { getDefaultDateRangePresets } from '@repo/ui/components';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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

import Sales from './Sales';

const listRequest = z.object({
  page: z.number(),
  perPage: z.number(),
  from: z.date().optional(),
  until: z.date().optional(),
});

beforeEach(() => {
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

describe('Sales date range filter', () => {
  it('shows standard range presets and filters billing list when applied', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const listInputs: z.infer<typeof listRequest>[] = [];

    const trpcClient = createTRPCClient<AppRouter>({
      links: [
        () =>
          ({ op }) =>
            observable((observer) => {
              if (op.path === 'billing.overview') {
                observer.next({
                  result: {
                    data: {
                      data: {
                        current: { revenue: '159000.00', profit: '110529.00' },
                        previous: { revenue: '26000.00', profit: '20325.00' },
                      },
                    },
                  },
                });
                observer.complete();

                return;
              }

              listInputs.push(listRequest.parse(op.input));
              observer.next({
                result: {
                  data: {
                    data: [],
                    count: 0,
                    canCreate: false,
                    canUpdate: false,
                  },
                },
              });
              observer.complete();
            }),
      ],
    });

    render(
      <QueryClientProvider client={client}>
        <TRPCProvider queryClient={client} trpcClient={trpcClient}>
          <Sales />
        </TRPCProvider>
      </QueryClientProvider>,
    );

    await screen.findByText('No bills found.');

    const revenueValue = await screen.findByText('₱159K');

    expect(screen.getByText('+₱133K')).toBeTruthy();
    expect(screen.getByText('₱110.5K')).toBeTruthy();
    expect(screen.getByText('+₱90.2K')).toBeTruthy();

    fireEvent.focus(revenueValue);
    expect((await screen.findByRole('tooltip')).textContent).toBe(
      '₱159,000.00',
    );

    const expected = getDefaultDateRangePresets().find(
      (preset) => preset.label === 'Last 7 days',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Filter dates' }));
    fireEvent.click(screen.getByRole('button', { name: 'Select Last 7 days' }));

    await waitFor(() => {
      expect(listInputs.at(-1)).toMatchObject({
        from: expected?.dateRange.from,
        until: dayjs(expected?.dateRange.to)
          .startOf('day')
          .add(1, 'day')
          .toDate(),
        page: 1,
      });
    });
  });
});
