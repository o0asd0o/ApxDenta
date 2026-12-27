import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { balance, dayKey, notices, type Workspace } from './__helpers';
import SlotPicker from './SlotPicker';
import TreatmentChoice from './TreatmentChoice';

const tomorrow = new Date('2027-01-03T18:00:00Z');

const history = {
  identity: {
    patientId: 'patient',
    organizationId: 'clinic',
    firstName: 'Ana',
    lastName: 'Tan',
    age: 30,
    email: 'ana@example.invalid',
    address: 'Metro Manila',
    phoneNumber: '123456789',
    clinic: 'Dental',
    clinicAddress: null,
    reminders: true,
    readAt: null,
    expiresAt: null,
  },
  appointments: [
    {
      id: 'A',
      startTime: tomorrow,
      endTime: new Date(tomorrow.getTime() + 3600000),
      updatedAt: new Date('2027-01-01'),
      confirmedAt: null,
      status: 'PENDING',
      staffId: '1',
      firstName: 'Dan',
      lastName: 'Cruz',
      initialTreatmentId: 't',
      treatment: 'Exam',
    },
  ],
  requests: [],
  intakes: [],
  records: [],
  bills: [],
} satisfies Workspace;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('patient portal', () => {
  it('uses Manila dates and shows a reminder only within 24 hours when enabled', () => {
    expect(dayKey(tomorrow)).toBe('2027-01-04');

    const clock = vi
      .spyOn(Date, 'now')
      .mockReturnValue(tomorrow.getTime() - 86400001);

    expect(notices(history)).toHaveLength(1);
    clock.mockReturnValue(tomorrow.getTime() - 86400000);
    expect(notices(history)[0]?.title).toContain('24 hours');
    expect(
      notices({
        ...history,
        identity: { ...history.identity, reminders: false },
      }),
    ).toHaveLength(1);
    clock.mockReturnValue(tomorrow.getTime());
    expect(notices(history).some((n) => n.title.includes('24 hours'))).toBe(
      false,
    );
  });
  it('keeps paid receipts out of outstanding balances', () => {
    const bill = {
      amount: '10.50',
      reservationId: 'A',
      billType: 'TREATMENT_FEE' as const,
      items: [],
      paymentType: null,
      methodName: null,
      paidAt: null,
      createdAt: tomorrow,
      tendered: null,
    };

    expect(
      balance({
        ...history,
        bills: [
          { ...bill, id: 1, status: 'PAID' },
          { ...bill, id: 2, status: 'UNPAID' },
        ],
      }),
    ).toBe(10.5);
  });
  it('shows the fixed treatment without an editable control when moving a visit', () => {
    render(
      <TreatmentChoice
        visit={history.appointments[0]}
        treatments={[]}
        value="t"
        onChange={() => {}}
      />,
    );
    expect(screen.getByText('Exam')).toBeTruthy();
    expect(screen.queryByRole('combobox')).toBeNull();
  });
  it('shows no slots for closed days and exposes the selected time to assistive technology', () => {
    const setChoice = vi.fn();

    const props = {
      duration: 1,
      choice: '',
      setChoice,
      day: '2027-01-04',
      loading: false,
      error: false,
    };

    const { rerender } = render(<SlotPicker {...props} slots={[]} />);
    expect(screen.getByText(/No openings/)).toBeTruthy();
    rerender(
      <SlotPicker
        {...props}
        choice={tomorrow.toISOString()}
        slots={[{ startTime: tomorrow }]}
      />,
    );
    fireEvent.click(screen.getByRole('button', { pressed: true }));
    expect(setChoice).toHaveBeenCalledWith(tomorrow.toISOString());
  });
});
