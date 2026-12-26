import { describe, expect, it } from 'vitest';

import {
  getReservationVisualState,
  getReservationVisualMeta,
  getWorkflowStatusVisual,
} from './reservationVisualHelpers';

describe('calendar billing indicators', () => {
  it('shows completion without a billing label when billing flags are withheld', () => {
    expect(
      getReservationVisualMeta(getReservationVisualState({ status: 'DONE' }))
        .label,
    ).toBe('Finished');
  });
  it.each([
    [false, false, 'Not billed'],
    [false, true, 'Unpaid'],
    [true, true, 'Partially paid'],
    [true, false, 'Issued bills paid'],
  ] as const)(
    'paid=%s unpaid=%s shows %s on finished visits',
    (hasPaidBill, hasUnpaidBill, label) => {
      const visit = { status: 'DONE', hasPaidBill, hasUnpaidBill } as const;
      expect(
        getReservationVisualMeta(getReservationVisualState(visit)).label,
      ).toBe(label);
      expect(getWorkflowStatusVisual(visit.status).label).toBe('Finished');
      expect(getReservationVisualState({ ...visit, status: 'ENCOUNTER' })).toBe(
        'inTreatment',
      );
      expect(getReservationVisualState({ ...visit, status: 'PENDING' })).toBe(
        'registered',
      );
    },
  );
});
