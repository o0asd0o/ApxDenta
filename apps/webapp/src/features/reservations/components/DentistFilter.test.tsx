import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { mapApiDoctorToReservationDoctor } from './__helpers';
import DentistFilter from './DentistFilter';

const doctor = { firstName: 'Kai', lastName: 'Cruz' };

const doctors = [
  mapApiDoctorToReservationDoctor({
    ...doctor,
    id: 'first',
    position: 'Prosthodontist',
  }),
  mapApiDoctorToReservationDoctor({
    ...doctor,
    id: 'second',
    position: 'N/A',
    specialistRecord: { title: 'Orthodontics' },
  }),
];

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
  Element.prototype.scrollIntoView ??= vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const openFilter = (width: number, selectedDoctorId = 'all') => {
  vi.stubGlobal('innerWidth', width);
  const onChange = vi.fn();
  render(
    <DentistFilter
      doctors={doctors}
      selectedDoctorId={selectedDoctorId}
      onDoctorChange={onChange}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: /^Dentist,/ }));

  return onChange;
};

describe('Dentist filter', () => {
  it('searches by specialty and selects the correct same-name dentist by keyboard on desktop', async () => {
    const onChange = openFilter(768);
    const search = await screen.findByRole('combobox');
    expect(document.activeElement).toBe(search);
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByText('Prosthodontist')).toBeTruthy();
    expect(screen.getAllByText('KC')).toHaveLength(2);
    fireEvent.change(search, { target: { value: 'ortho' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.getByText('Orthodontics')).toBeTruthy();
    fireEvent.keyDown(search, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('second');
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('opens a mobile dialog without focusing search and resets the filter', async () => {
    const onChange = openFilter(390, 'first');

    const dialog = within(
      await screen.findByRole('dialog', { name: 'Select dentist' }),
    );

    expect(document.activeElement).toBe(dialog.getByRole('heading'));
    const search = dialog.getByRole('combobox');
    fireEvent.change(search, { target: { value: 'unmatched' } });
    expect(dialog.getByText('No dentists found.')).toBeTruthy();
    fireEvent.change(search, { target: { value: 'Cruz' } });
    expect(dialog.getAllByRole('option')).toHaveLength(2);
    fireEvent.change(search, { target: { value: '' } });
    fireEvent.click(dialog.getByText('All Dentists'));
    expect(onChange).toHaveBeenCalledWith('all');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
