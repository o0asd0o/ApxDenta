import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { FormEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  AddManualProductSheet,
  getManualOrderLineKey,
} from './AddManualProductSheet';

afterEach(cleanup);

describe('AddManualProductSheet', () => {
  it('prefills initial name, validates with react-hook-form, and prevents bubbling to a parent form', async () => {
    const parentSubmit = vi.fn((e: FormEvent) => e.preventDefault());
    const onAdd = vi.fn();
    const onOpenChange = vi.fn();

    render(
      <form onSubmit={parentSubmit}>
        <AddManualProductSheet
          open
          onOpenChange={onOpenChange}
          initialName="Dental Gauze"
          onAdd={onAdd}
        />
      </form>,
    );

    const nameInput = screen.getByLabelText(
      'Product name *',
    ) as HTMLInputElement;

    expect(nameInput.value).toBe('Dental Gauze');

    fireEvent.click(screen.getByRole('button', { name: 'Add product' }));

    expect(await screen.findByText('SKU is required')).toBeTruthy();
    expect(screen.getByText('Category is required')).toBeTruthy();
    expect(parentSubmit).not.toHaveBeenCalled();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('normalizes duplicate manual item keys case-insensitively', () => {
    expect(getManualOrderLineKey('  SKU-1 ', ' Lidocaine  ')).toBe(
      'sku-1::lidocaine',
    );
  });
});
