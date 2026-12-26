import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { getStaffRoleLabel } from '../../__helpers';
import type { StaffData } from './__employee-data-types';
import EmploymentDetailsCard from './EmploymentDetailsCard';

const baseStaffData: StaffData = {
  id: '0b49b9db-1331-4e18-bd86-8bc105268927',
  firstName: 'QA',
  lastName: 'Mobile',
  email: 'qa@example.invalid',
  contactNumber: '+639178223344',
  employmentType: 'FULL_TIME',
  status: 'ACTIVE',
  type: 'DOCTOR',
  createdAt: new Date('2026-01-01T00:00:00Z'),
  specialist: null,
};

afterEach(() => {
  cleanup();
});

describe('EmploymentDetailsCard and role labels', () => {
  it('shows Doctor when a doctor has no specialist assigned', () => {
    render(<EmploymentDetailsCard staff={baseStaffData} />);

    expect(screen.getByText('Doctor')).toBeTruthy();
    expect(screen.queryByText('General Staff')).toBeNull();
  });

  it('shows specialist title when assigned and General Staff for non-doctors', () => {
    render(
      <EmploymentDetailsCard
        staff={{
          ...baseStaffData,
          specialist: { title: 'Cosmetic Dentistry', code: 'SP COSM' },
        }}
      />,
    );

    expect(screen.getByText('Cosmetic Dentistry')).toBeTruthy();

    cleanup();

    render(
      <EmploymentDetailsCard
        staff={{
          ...baseStaffData,
          type: 'STAFF',
          specialist: null,
        }}
      />,
    );

    expect(screen.getByText('General Staff')).toBeTruthy();
  });

  it('resolves specialistRecord fallback consistently for staff cards', () => {
    expect(
      getStaffRoleLabel({
        type: 'DOCTOR',
        specialistRecord: null,
      }),
    ).toBe('Doctor');

    expect(
      getStaffRoleLabel({
        type: 'STAFF',
        specialistRecord: null,
      }),
    ).toBe('General Staff');

    expect(
      getStaffRoleLabel({
        type: 'DOCTOR',
        specialistRecord: { title: 'Orthodontics' },
      }),
    ).toBe('Orthodontics');
  });
});
