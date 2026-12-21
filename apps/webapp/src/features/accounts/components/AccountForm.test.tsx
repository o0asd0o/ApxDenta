import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AccountForm } from './AccountForm';

afterEach(cleanup);

describe('AccountForm', () => {
  it('validates fields with react-hook-form and submits normalized opening balance', async () => {
    const onSave = vi.fn();
    render(<AccountForm busy={false} onSave={onSave} onClose={vi.fn()} />);

    const save = screen.getByRole('button', {
      name: 'Save',
    }) as HTMLButtonElement;

    await waitFor(() => expect(save.disabled).toBe(true));

    fireEvent.change(screen.getByLabelText('Account name'), {
      target: { value: 'Treatment fund' },
    });

    await waitFor(() => expect(save.disabled).toBe(false));
    fireEvent.click(save);

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        {
          name: 'Treatment fund',
          description: '',
          icon: 'cash',
          color: 'mint',
        },
        '0',
      ),
    );
  });

  it('enables Save immediately when editing a valid existing account', async () => {
    render(
      <AccountForm
        busy={false}
        onSave={vi.fn()}
        onClose={vi.fn()}
        account={{
          id: 'acc-1',
          name: 'Operating Cash',
          description: 'Daily funds',
          icon: 'wallet',
          color: 'blue',
          currentAmount: '500.00',
          isActive: true,
        }}
      />,
    );

    const save = screen.getByRole('button', {
      name: 'Save',
    }) as HTMLButtonElement;

    await waitFor(() => expect(save.disabled).toBe(false));
  });
});
