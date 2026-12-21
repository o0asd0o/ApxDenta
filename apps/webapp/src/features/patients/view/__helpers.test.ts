import { describe, expect, it } from 'vitest';

import { adjacentTooth, getTooth, teeth } from '@/components/odontogram/teeth';

import { appointmentsForTab } from './__helpers';
import type { Appointment } from './__types';

describe('permanent odontogram', () => {
  it('maps every FDI number once and preserves patient orientation', () => {
    expect(new Set(teeth.map((t) => t.number)).size).toBe(32);

    for (const quadrant of [1, 2, 3, 4]) {
      for (let i = 1; i <= 8; i++)
        expect(getTooth(10 * quadrant + i)).toBeDefined();
    }

    expect(getTooth(22)?.name).toBe('Maxillary Left Lateral Incisor');
    expect(getTooth(48)?.name).toBe('Mandibular Right Third Molar');
    expect(getTooth(null)).toBeUndefined();
    expect(getTooth(51)).toBeUndefined();
  });
  it('moves between arches and across the midline without wrapping', () => {
    expect(adjacentTooth(11, 'ArrowRight')).toBe(21);
    expect(adjacentTooth(31, 'ArrowLeft')).toBe(41);
    expect(adjacentTooth(22, 'ArrowDown')).toBe(32);
    expect(adjacentTooth(46, 'ArrowUp')).toBe(16);
    expect(adjacentTooth(18, 'ArrowLeft')).toBeUndefined();
  });
});

describe('patient appointments', () => {
  it('separates active reservations from history at the end time without mutating the record', () => {
    const visit = (
      status: Appointment['status'],
      end: number,
    ): Appointment => ({
      id: String(end),
      status,
      startTime: new Date(end - 2),
      endTime: new Date(end),
      treatmentId: 't',
      treatment: 'Cleaning',
      note: null,
      firstName: 'Sam',
      lastName: 'Test',
      attachments: [],
    });

    const rows = [
      visit('CANCELLED', 30),
      visit('PENDING', 20),
      visit('ENCOUNTER', 11),
      visit('PENDING', 10),
      visit('NO_SHOW', 7),
      visit('DONE', 5),
    ];

    expect(appointmentsForTab(rows, true, 10).map((r) => r.id)).toEqual([
      '11',
      '20',
    ]);
    expect(appointmentsForTab(rows, false, 10).map((r) => r.id)).toEqual([
      '30',
      '10',
      '7',
      '5',
    ]);
    expect(rows[0].id).toBe('30');
  });
});
