import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import type { Checkup } from '../__types';
import MedicalRecord from './MedicalRecord';

afterEach(cleanup);

const service = {
  id: 'one',
  toothNumber: 22,
  status: 'DONE' as const,
  treatment: 'Filling',
  condition: 'Caries',
  note: 'Restored',
  unapprovedReason: null,
};

const checkup: Checkup = {
  id: 'current',
  record: null,
  status: 'LATEST',
  createdAt: new Date(),
  updatedAt: new Date(),
  firstName: 'Test',
  lastName: 'Dentist',
  allergies: [],
  particularSickness: [],
  bloodPressureHg: 70,
  bloodPressureMm: 110,
  occlusi: 'NORMAL',
  torusPalatinus: 'NO',
  torusMandibularis: 'NO',
  palatum: 'NO',
  diastema: 'No',
  anomalous: 'No',
  othersNotListed: null,
  medical: [
    service,
    { ...service, id: 'two', toothNumber: null, note: 'Unassigned' },
  ],
  cosmetic: [
    {
      id: 'cosmetic',
      treatment: 'Whitening',
      condition: null,
      maxilla: true,
      mandible: false,
      approved: false,
      unapprovedReason: 'Deferred',
    },
  ],
};

it('keeps archived history with the correct tooth and preserves selection across service tabs', () => {
  render(
    <MedicalRecord
      checkups={[
        checkup,
        {
          ...checkup,
          id: 'prior',
          status: 'ARCHIVED',
          medical: [
            { ...service, id: 'old', note: 'Initial exam', status: 'PENDING' },
          ],
          cosmetic: [],
        },
      ]}
    />,
  );
  expect(screen.getAllByRole('button', { name: /^Tooth / })).toHaveLength(32);
  expect(screen.getByText('Initial exam')).toBeTruthy();
  expect(screen.getByText('Restored')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /^Tooth 21,/ }));
  expect(screen.queryByText('Initial exam')).toBeNull();
  expect(screen.queryByText('Restored')).toBeNull();
  fireEvent.mouseDown(screen.getByRole('tab', { name: 'Cosmetic' }), {
    button: 0,
  });
  expect(screen.getByText('Whitening')).toBeTruthy();
  expect(screen.getByText('Maxilla')).toBeTruthy();
  fireEvent.mouseDown(screen.getByRole('tab', { name: 'Medical' }), {
    button: 0,
  });
  expect(screen.getByText('No medical records for tooth 21.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Other records/ }));
  expect(screen.getByText('Unassigned')).toBeTruthy();
});

it('allows keyboard selection even when there are no findings', () => {
  render(<MedicalRecord checkups={[]} />);
  fireEvent.keyDown(screen.getByRole('button', { name: /^Tooth 11,/ }), {
    key: 'ArrowRight',
  });
  expect(screen.getByText('No medical records for tooth 21.')).toBeTruthy();
});

it('shows separate arch outcomes and the reason for unfinished work', () => {
  render(
    <MedicalRecord
      checkups={[
        {
          ...checkup,
          cosmetic: checkup.cosmetic.map((c) => ({
            ...c,
            mandible: true,
            approved: true,
            unapprovedReason: null,
          })),
          record: {
            outcomes: [
              {
                serviceId: 'cosmetic',
                area: 'MAXILLA',
                done: true,
                reason: '',
              },
              {
                serviceId: 'cosmetic',
                area: 'MANDIBLE',
                done: false,
                reason: 'Follow up',
              },
            ],
            summary: [],
          },
        },
      ]}
    />,
  );
  fireEvent.mouseDown(screen.getByRole('tab', { name: 'Cosmetic' }), {
    button: 0,
  });
  expect(screen.getByText('Maxilla')).toBeTruthy();
  expect(screen.getByText('Mandible')).toBeTruthy();
  expect(screen.getByText('Done')).toBeTruthy();
  expect(screen.getByText('Not Done')).toBeTruthy();
  expect(screen.getByText('Reason: Follow up')).toBeTruthy();
});
