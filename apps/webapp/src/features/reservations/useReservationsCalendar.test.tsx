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
];

const renderCalendarHook = (searchParams: string) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            if (op.path === 'staffs.getAllStaffs') {
              observer.next({
                result: { data: { status: 'SUCCESS', data: doctorsFixture } },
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

  return renderHook(() => useReservationsCalendar(), { wrapper: Wrapper });
};

afterEach(() => {
  cleanup();
});

describe('useReservationsCalendar doctorId query param', () => {
  it('pre-filters the calendar to the doctor specified by doctorId', async () => {
    const { result } = renderCalendarHook('?doctorId=doctor-1');

    await waitFor(() => {
      expect(result.current.doctors).toHaveLength(2);
    });

    expect(result.current.selectedDoctorId).toBe('doctor-1');
    expect(result.current.filteredDoctors).toHaveLength(1);
    expect(result.current.filteredDoctors[0]?.id).toBe('doctor-1');

    await act(async () => {
      await result.current.setSelectedDoctorId('all');
    });

    expect(result.current.selectedDoctorId).toBe('all');
    expect(result.current.filteredDoctors).toHaveLength(2);
  });

  it('falls back to all doctors when doctorId does not match an active doctor', async () => {
    const { result } = renderCalendarHook('?doctorId=unknown-staff');

    await waitFor(() => {
      expect(result.current.doctors).toHaveLength(2);
    });

    expect(result.current.selectedDoctorId).toBe('all');
    expect(result.current.filteredDoctors).toHaveLength(2);
  });
});
