import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { AvailableClinicAccount } from '../__types';
import { BankAccountForm } from './BankAccountForm';

const availableAccounts: AvailableClinicAccount[] = [
  {
    id: 'asset-1',
    name: 'Main Operating Bank',
    color: 'blue',
    icon: 'bank',
    isActive: true,
  },
];

describe('BankAccountForm', () => {
  it('validates required bank fields and submits trimmed payload', async () => {
    const onSave = vi.fn();
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <BankAccountForm
          availableAccounts={availableAccounts}
          busy={false}
          onSave={onSave}
          onClose={vi.fn()}
        />
      </QueryClientProvider>,
    );

    const submit = screen.getByRole('button', {
      name: 'Add bank account',
    }) as HTMLButtonElement;

    fireEvent.click(submit);

    await waitFor(() => {
      expect(screen.getByText('Enter a bank name.')).toBeTruthy();
      expect(screen.getByText('Enter an account name.')).toBeTruthy();
      expect(screen.getByText('Enter an account number.')).toBeTruthy();
    });
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Bank name'), {
      target: { value: '  BDO Unibank  ' },
    });
    fireEvent.change(screen.getByLabelText('Account name'), {
      target: { value: '  ApxDenta Clinic Inc.  ' },
    });
    fireEvent.change(screen.getByLabelText('Account number'), {
      target: { value: ' 0012-3456-7890 ' },
    });
    fireEvent.change(screen.getByLabelText(/Payment instructions/i), {
      target: { value: ' Show receipt at front desk ' },
    });

    fireEvent.click(submit);

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        bankName: 'BDO Unibank',
        accountName: 'ApxDenta Clinic Inc.',
        accountNumber: '0012-3456-7890',
        instructions: 'Show receipt at front desk',
        assetId: null,
        imageId: null,
      });
    });
  });
});
