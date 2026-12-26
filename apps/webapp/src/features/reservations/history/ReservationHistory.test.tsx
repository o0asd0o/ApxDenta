import type { AppRouter } from '@repo/domain/server';
import { SidebarProvider } from '@repo/ui/components';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createTRPCClient } from '@trpc/client';
import { observable } from '@trpc/server/observable';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { TRPCProvider } from '@/lib/trpc';

import ReservationHistory from './ReservationHistory';

const request = z.object({
  page: z.number(),
  perPage: z.number(),
  search: z.string().optional(),
  staffId: z.string().optional(),
  from: z.date().optional(),
  until: z.date(),
  hasNotes: z.boolean().optional(),
});

const doctorFixture = [
  {
    id: 'doctor-1',
    firstName: 'Rafael',
    lastName: 'Santos',
    position: 'Endodontics',
    specialty: 'Endodontics',
    todayAppointments: 1,
    isAvailable: true,
    assignedTreatmentIds: [],
  },
  {
    id: 'doctor-2',
    firstName: 'Elena',
    lastName: 'Mendoza',
    position: 'General Dentistry',
    specialty: 'General Dentistry',
    todayAppointments: 0,
    isAvailable: true,
    assignedTreatmentIds: [],
  },
];

type RenderOptions = {
  doctors?: typeof doctorFixture;
  myId?: string | null;
  selectedDoctorId?: string;
  onDoctorChange?: (doctorId: string | null) => void;
};

const renderHistory = (options: RenderOptions = {}) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const onSelect = vi.fn();
  const requests: z.infer<typeof request>[] = [];

  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            const input = request.parse(op.input);
            requests.push(input);
            const count = input.search ? 0 : input.hasNotes ? 1 : 11;
            const treatment = { id: 't', name: 'Cleaning' };

            const row = {
              id: String(input.page),
              startTime: new Date(),
              endTime: new Date(),
              patient: {
                id: 'p',
                name: input.page === 1 ? 'Alex Lee' : 'Pat Kim',
              },
              doctor: { id: 'd', firstName: 'Lee', lastName: 'Santos' },
              status: 'DONE',
              duration: 60,
              treatment,
              note: input.hasNotes ? 'Review' : null,
            };

            observer.next({
              result: {
                data: {
                  data: count ? [row] : [],
                  count,
                  treatments: [treatment],
                  summary: {
                    DONE: count,
                    PENDING: 0,
                    ENCOUNTER: 0,
                    NO_SHOW: 0,
                    CANCELLED: 0,
                  },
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
        <SidebarProvider>
          <ReservationHistory
            doctors={options.doctors ?? []}
            myId={options.myId}
            selectedDoctorId={options.selectedDoctorId}
            onDoctorChange={options.onDoctorChange}
            onSelectReservation={onSelect}
          />
        </SidebarProvider>
      </TRPCProvider>
    </QueryClientProvider>,
  );

  return { requests, onSelect };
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

describe('Reservation history', () => {
  it('displays filtered totals, opens the selected reservation and resets pagination on search', async () => {
    const { requests, onSelect } = renderHistory();
    await screen.findByText('Alex Lee');
    const tomorrow = new Date();
    tomorrow.setHours(24, 0, 0, 0);
    expect(requests[0]).toMatchObject({
      page: 1,
      perPage: 10,
      until: tomorrow,
    });
    expect(within(screen.getByRole('region')).getAllByText('11')).toHaveLength(
      2,
    );
    fireEvent.click(screen.getByLabelText('Go to next page'));
    fireEvent.click(await screen.findByText('Pat Kim'));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: '2' }));
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: ' unmatched ' },
    });
    await screen.findByText('No reservations match your filters.');
    expect(requests.at(-1)).toMatchObject({ page: 1, search: 'unmatched' });
    fireEvent.click(screen.getByText('Clear all'));
    await screen.findByText('Alex Lee');
  });

  it('applies the calendar notes filter to the server query', async () => {
    const { requests } = renderHistory();
    await screen.findByText('Alex Lee');
    fireEvent.click(screen.getByLabelText('Filter'));
    fireEvent.click(screen.getByText('Has notes'));
    fireEvent.click(screen.getByText('Apply Filters'));
    await screen.findByText('Review');
    expect(requests.at(-1)).toMatchObject({ hasNotes: true, page: 1 });
  });

  it('applies a default date range preset from the range picker', async () => {
    const { requests } = renderHistory();
    await screen.findByText('Alex Lee');
    fireEvent.click(
      screen.getByRole('button', { name: 'Reservation date range' }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Select Today' }));
    await screen.findByText('Alex Lee');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expect(requests.at(-1)).toMatchObject({ from: today, page: 1 });
  });

  it('defaults doctor history to My Schedule and preserves explicit All Dentists selection', async () => {
    const { requests } = renderHistory({
      doctors: doctorFixture,
      myId: 'doctor-1',
    });

    await screen.findByText('Alex Lee');
    expect(requests[0]).toMatchObject({ staffId: 'doctor-1', page: 1 });
    expect(screen.getByLabelText('Dentist, My Schedule')).toBeTruthy();
    expect(screen.queryByText('Clear all')).toBeNull();

    cleanup();
    const onDoctorChange = vi.fn();

    const explicitAll = renderHistory({
      doctors: doctorFixture,
      myId: 'doctor-1',
      selectedDoctorId: 'all',
      onDoctorChange,
    });

    await screen.findByText('Alex Lee');
    expect(explicitAll.requests[0].staffId).toBeUndefined();
    expect(screen.getByLabelText('Dentist, All Dentists')).toBeTruthy();
    fireEvent.click(screen.getByText('Clear all'));
    expect(onDoctorChange).toHaveBeenCalledWith(null);
  });
});
