import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  type ClinicAccountOption,
  ClinicAccountSelect,
} from './ClinicAccountSelect';

afterEach(cleanup);

const accounts: ClinicAccountOption[] = [
  {
    id: 'acc-funds',
    name: 'Funds',
    color: 'mint',
    icon: 'cash',
    isActive: true,
  },
  {
    id: 'acc-bank',
    name: 'My Money',
    color: 'blue',
    icon: 'bank',
    isActive: true,
  },
];

describe('ClinicAccountSelect', () => {
  it('shows the default icon when unlinked and swaps to the chosen account icon when selected', () => {
    const { rerender } = render(
      <ClinicAccountSelect
        aria-label="Linked Clinic Account"
        value="__unlinked__"
        onValueChange={vi.fn()}
        accounts={accounts}
        unlinkedOption={{
          value: '__unlinked__',
          label: 'None (choose at billing)',
        }}
      />,
    );

    const trigger = screen.getByRole('combobox', {
      name: 'Linked Clinic Account',
    });

    expect(trigger.textContent).toContain('None (choose at billing)');
    expect(trigger.querySelector('[data-account-icon]')).toBeNull();

    rerender(
      <ClinicAccountSelect
        aria-label="Linked Clinic Account"
        value="acc-bank"
        onValueChange={vi.fn()}
        accounts={accounts}
        unlinkedOption={{
          value: '__unlinked__',
          label: 'None (choose at billing)',
        }}
      />,
    );

    const icon = trigger.querySelector('[data-account-icon]');
    expect(icon?.getAttribute('data-account-icon')).toBe('bank');
    expect(icon?.getAttribute('data-account-color')).toBe('blue');
    expect(trigger.textContent).toContain('My Money');
  });

  it('includes an inactive linked account with muted icon', () => {
    render(
      <ClinicAccountSelect
        aria-label="Linked Clinic Account"
        value="acc-old"
        onValueChange={vi.fn()}
        accounts={accounts}
        currentLinked={{
          id: 'acc-old',
          name: 'Legacy Drawer',
          color: 'coral',
          icon: 'wallet',
          isActive: false,
        }}
        unlinkedOption={{
          value: '__unlinked__',
          label: 'None (choose at billing)',
        }}
      />,
    );

    const trigger = screen.getByRole('combobox', {
      name: 'Linked Clinic Account',
    });

    expect(trigger.textContent).toContain('Legacy Drawer (Inactive)');
    const icon = trigger.querySelector('[data-account-icon]');
    expect(icon?.getAttribute('data-account-icon')).toBe('wallet');
    expect(icon?.className).toContain('bg-[#e3e5eb]');
  });
});
