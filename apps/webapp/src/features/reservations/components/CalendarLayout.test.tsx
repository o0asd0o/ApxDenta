import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import DayView from './DayView';
import ReservationCard from './ReservationCard';
import ReservationFilterDialog from './ReservationFilterDialog';
import type { Doctor, Reservation } from './types';
import WeekView from './WeekView';

const makeDoctor = (id: string, firstName: string): Doctor => ({
  id,
  firstName,
  lastName: 'Santos',
  position: 'Endodontics',
  specialty: 'Endodontics',
  todayAppointments: 1,
  isAvailable: true,
  assignedTreatmentIds: [],
});

const makeReservation = (doctor: Doctor): Reservation => ({
  id: `res-${doctor.id}`,
  patient: { id: 'pat-1', name: 'Andrea Dela Rosa' },
  doctor,
  treatment: {
    id: 'trt-1',
    name: 'Light-Cure Composite Restoration (Filling)',
  },
  startTime: new Date('2026-12-26T10:30:00'),
  endTime: new Date('2026-12-26T11:30:00'),
  duration: 60,
  status: 'ENCOUNTER',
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
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Calendar layout and filter dialog regression checks', () => {
  it('contains positioned descendants inside WeekView scroll container and cards', () => {
    const doctors = [makeDoctor('d-1', 'Rafael'), makeDoctor('d-2', 'Elena')];

    const { container } = render(
      <WeekView
        startDate={new Date('2026-12-21T00:00:00')}
        doctors={doctors}
        reservations={[
          makeReservation(doctors[0]),
          makeReservation(doctors[1]),
        ]}
      />,
    );

    const scroller = container.querySelector('.indiana-scroll-container');
    expect(scroller?.className).toContain('relative');
    expect(scroller?.className).toContain('max-w-full');

    const cards = container.querySelectorAll('[data-reservation-card]');
    expect(cards.length).toBeGreaterThan(0);

    for (const card of cards) {
      expect(card.className).toContain('relative');
      expect(card.className).toContain('overflow-hidden');
    }
  });

  it('uses fluid single-doctor width on mobile DayView and keeps status pill shrink-0', () => {
    const doctor = makeDoctor('d-1', 'Rafael');
    const reservation = makeReservation(doctor);

    const { container } = render(
      <DayView
        date={new Date('2026-12-26T00:00:00')}
        doctors={[doctor]}
        reservations={[reservation]}
      />,
    );

    const scroller = container.querySelector('.indiana-scroll-container');
    expect(scroller?.className).toContain('relative');
    expect(scroller?.firstElementChild?.className).toContain('w-full');
    expect(container.innerHTML).toContain('min-w-0 flex-1 sm:w-[340px]');

    cleanup();
    render(<ReservationCard reservation={reservation} startHour={6} />);

    const statusBadge = screen.getByText('Doing Treatment').parentElement;
    expect(statusBadge?.className).toContain('shrink-0');
  });

  it('focuses the dialog heading instead of auto-opening the Status dropdown', async () => {
    render(
      <ReservationFilterDialog
        open={true}
        setOpen={vi.fn()}
        defaultFilters={{}}
        treatments={[]}
        applyFilters={vi.fn()}
      />,
    );

    const heading = await screen.findByText('Filter Reservations');
    await waitFor(() => expect(document.activeElement).toBe(heading));
    expect(screen.queryByRole('option', { name: 'Finished' })).toBeNull();

    const statusInput = screen.getByPlaceholderText('Select statuses');
    fireEvent.focus(statusInput);
    expect(
      await screen.findByRole('option', { name: 'Finished' }),
    ).toBeTruthy();
  });
});
