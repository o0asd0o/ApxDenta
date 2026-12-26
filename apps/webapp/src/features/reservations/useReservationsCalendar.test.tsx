import type { AppRouter } from '@repo/domain/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { createTRPCClient } from '@trpc/client';
import { observable } from '@trpc/server/observable';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import type React from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { TRPCProvider } from '@/lib/trpc';

import { useReservationsCalendar } from './useReservationsCalendar';

const doctorsFixture = [
  {
    id: 'doctor-1',
    firstName: 'Terrance',
    lastName: 'Daniel',
    position: 'Dentist',
    status: 'ACTIVE',
    specialistRecord: { title: 'Oral Medicine' },
    avatar: null,
    assignedServices: [],
  },
  {
    id: 'doctor-2',
    firstName: 'Kai',
    lastName: 'Cruz',
    position: 'Dentist',
    status: 'ACTIVE',
    specialistRecord: { title: 'Orthodontics' },
    avatar: null,
    assignedServices: [],
  },
  {
    id: 'doctor-terminated',
    firstName: 'Sam',
    lastName: 'Reyes',
    position: 'Dentist',
    status: 'TERMINATED',
    specialistRecord: { title: 'Endodontics' },
    avatar: null,
    assignedServices: [],
  },
];

const renderCalendarHook = (searchParams: string) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const staffInputs: unknown[] = [];

  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            if (op.path === 'staffs.getViewerContext') {
              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    data: { role: 'doctor', staffId: 'doctor-1' },
                  },
                },
              });
            } else if (op.path === 'reservations.getBookingDoctors') {
              staffInputs.push(op.input);

              const items = doctorsFixture.filter(
                (doctor) => doctor.status === 'ACTIVE',
              );

              observer.next({
                result: { data: { status: 'SUCCESS', data: items } },
              });
            } else if (op.path === 'reservations.getAllReservations') {
              observer.next({
                result: { data: { status: 'SUCCESS', data: [] } },
              });
            } else {
              observer.next({
                result: { data: { status: 'SUCCESS', data: [] } },
              });
            }

            observer.complete();
          }),
    ],
  });

  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <NuqsTestingAdapter searchParams={searchParams}>
      <QueryClientProvider client={client}>
        <TRPCProvider queryClient={client} trpcClient={trpcClient}>
          {children}
        </TRPCProvider>
      </QueryClientProvider>
    </NuqsTestingAdapter>
  );

  return {
    staffInputs,
    ...renderHook(() => useReservationsCalendar(), { wrapper: Wrapper }),
  };
};

afterEach(() => {
  cleanup();
});

describe('useReservationsCalendar doctorId query param', () => {
  it('uses My Schedule by default but preserves explicit all and the linked date', async () => {
    const mine = renderCalendarHook('');
    await waitFor(() =>
      expect(mine.result.current.selectedDoctorId).toBe('doctor-1'),
    );
    mine.unmount();
    const all = renderCalendarHook('?doctorId=all&date=2026-12-15');
    await waitFor(() => expect(all.result.current.myId).toBe('doctor-1'));
    expect(all.result.current.selectedDoctorId).toBe('all');
    expect(all.result.current.selectedDate.getDate()).toBe(15);
  });

  it('requests and exposes only active doctors on the calendar and pre-filters by doctorId', async () => {
    const { result, staffInputs } = renderCalendarHook('?doctorId=doctor-1');

    await waitFor(() => {
      expect(result.current.doctors).toHaveLength(2);
    });

    expect(staffInputs).toContainEqual({
      history: false,
    });
    expect(
      result.current.doctors.some(
        (doctor) => doctor.id === 'doctor-terminated',
      ),
    ).toBe(false);
    expect(result.current.selectedDoctorId).toBe('doctor-1');
    expect(result.current.filteredDoctors).toHaveLength(1);
    expect(result.current.filteredDoctors[0]?.id).toBe('doctor-1');

    await act(async () => {
      await result.current.setSelectedDoctorId('all');
    });

    expect(result.current.selectedDoctorId).toBe('all');
    expect(result.current.filteredDoctors).toHaveLength(2);
  });

  it('falls back to all active doctors when doctorId is terminated or unknown', async () => {
    const { result } = renderCalendarHook('?doctorId=doctor-terminated');

    await waitFor(() => {
      expect(result.current.doctors).toHaveLength(2);
    });

    expect(result.current.selectedDoctorId).toBe('all');
    expect(result.current.filteredDoctors).toHaveLength(2);
  });

  it('defaults log history doctor scope to My Schedule and preserves explicit doctorId=all', async () => {
    const mineLog = renderCalendarHook('?tab=log');

    await waitFor(() =>
      expect(mineLog.result.current.historyDoctorId).toBe('doctor-1'),
    );
    mineLog.unmount();

    const allLog = renderCalendarHook('?tab=log&doctorId=all');

    await waitFor(() => expect(allLog.result.current.myId).toBe('doctor-1'));
    expect(allLog.result.current.historyDoctorId).toBe('all');
  });
});
