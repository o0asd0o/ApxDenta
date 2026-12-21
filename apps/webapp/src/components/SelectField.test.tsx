import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SelectField } from './SelectField';

afterEach(cleanup);

describe('SelectField', () => {
  it('renders a bordered, padded trigger with forwarded accessibility attributes', () => {
    render(
      <SelectField
        id="vendor"
        value="v1"
        onValueChange={vi.fn()}
        aria-describedby="vendor-hint"
        icon={<span data-testid="vendor-icon" />}
        options={[{ value: 'v1', label: 'Default Dental Supplier' }]}
      />,
    );

    const trigger = screen.getByRole('combobox');
    expect(trigger.id).toBe('vendor');
    expect(trigger.getAttribute('aria-describedby')).toBe('vendor-hint');
    expect(trigger.className).toContain('border');
    expect(trigger.className).toContain('border-border');
    expect(trigger.className).toContain('px-3');
    expect(trigger.className).not.toContain('border-transparent');
    expect(trigger.className).not.toContain('px-0');
    expect(screen.getByTestId('vendor-icon')).toBeTruthy();
    expect(trigger.textContent).toContain('Default Dental Supplier');
  });

  it('applies error styling when aria-invalid is true', () => {
    render(
      <SelectField
        aria-label="Category"
        aria-invalid={true}
        value=""
        onValueChange={vi.fn()}
        placeholder="Select category"
        options={[{ value: 'a', label: 'A' }]}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: 'Category' });
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(trigger.className).toContain('border-red-500');
  });

  it('replaces the fallback trigger icon with the selected option icon', () => {
    render(
      <SelectField
        aria-label="Account"
        value="acc-2"
        onValueChange={vi.fn()}
        icon={<span data-testid="fallback-icon" />}
        options={[
          {
            value: 'acc-1',
            label: 'Funds',
            icon: <span data-testid="funds-icon" />,
          },
          {
            value: 'acc-2',
            label: 'My Money',
            icon: <span data-testid="money-icon" />,
          },
        ]}
      />,
    );

    expect(screen.queryByTestId('fallback-icon')).toBeNull();
    expect(screen.getByTestId('money-icon')).toBeTruthy();
    expect(
      screen.getByRole('combobox', { name: 'Account' }).textContent,
    ).toContain('My Money');
  });
});
