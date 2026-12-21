import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { AvailableClinicAccount, CashPaymentMethod } from '../__types';
import { CashMethodForm } from './CashMethodForm';

const sampleCash: CashPaymentMethod = {
  id: 'cash-1',
  kind: 'CASH',
  name: 'Cash',
  isActive: true,
  currency: 'PHP',
  cashPresets: [500, 1000, 2000, 5000],
  assetId: null,
  linkedAccount: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const availableAccounts: AvailableClinicAccount[] = [
  {
    id: 'asset-1',
    name: 'Petty Cash Drawer',
    color: 'mint',
    icon: 'cash',
    isActive: true,
  },
];

describe('CashMethodForm', () => {
  it('adds and removes PHP quick-amount presets and submits normalized values', async () => {
    const onSave = vi.fn();
    render(
      <CashMethodForm
        cash={sampleCash}
        availableAccounts={availableAccounts}
        busy={false}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );

    const input = screen.getByLabelText('New quick-amount preset');
    fireEvent.change(input, { target: { value: '1500' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByText('₱1,500')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Remove ₱500 preset' }));
    expect(screen.queryByText('₱500')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        assetId: null,
        cashPresets: [1000, 1500, 2000, 5000],
      });
    });
  });

  it('prevents duplicate quick-amount presets with inline validation feedback', () => {
    render(
      <CashMethodForm
        cash={sampleCash}
        availableAccounts={availableAccounts}
        busy={false}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    const input = screen.getByLabelText('New quick-amount preset');
    fireEvent.change(input, { target: { value: '1000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByRole('alert').textContent).toContain(
      'That amount is already in your presets.',
    );
  });
});
