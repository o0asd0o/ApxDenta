import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Account } from '../__types';
import { TransferForm } from './TransferForm';

afterEach(cleanup);

const ACCOUNTS: Account[] = [
  {
    id: 'acc-1',
    name: 'Free Cash',
    description: '',
    icon: 'cash',
    color: 'mint',
    currentAmount: '100.00',
    isActive: true,
  },
  {
    id: 'acc-2',
    name: 'Treatment Fund',
    description: '',
    icon: 'wallet',
    color: 'blue',
    currentAmount: '250.00',
    isActive: true,
  },
];

describe('TransferForm', () => {
  it('blocks insufficient funds and submits valid transfer input via react-hook-form', async () => {
    const onReview = vi.fn();
    render(
      <TransferForm
        accounts={ACCOUNTS}
        onClose={vi.fn()}
        onReview={onReview}
      />,
    );

    const amountInput = screen.getByLabelText('Amount');

    const submit = screen.getByRole('button', {
      name: 'Transfer',
    }) as HTMLButtonElement;

    fireEvent.change(amountInput, { target: { value: '150' } });
    expect(
      await screen.findByText('Insufficient funds in the source account.'),
    ).toBeTruthy();
    expect(submit.disabled).toBe(true);

    fireEvent.change(amountInput, { target: { value: '50.25' } });
    await waitFor(() => expect(submit.disabled).toBe(false));

    fireEvent.click(submit);
    await waitFor(() =>
      expect(onReview).toHaveBeenCalledWith(
        expect.objectContaining({
          from: ACCOUNTS[0],
          to: ACCOUNTS[1],
          input: expect.objectContaining({
            fromAssetId: 'acc-1',
            toAssetId: 'acc-2',
            amount: '50.25',
            note: '',
          }),
        }),
      ),
    );
  });
});
