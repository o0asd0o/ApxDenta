import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type React from 'react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { ExpenseCategoryOption } from '../__types';
import ExpenseCategoryInput from './ExpenseCategoryInput';

const sampleCategories: ExpenseCategoryOption[] = [
  { id: 'cat-1', name: 'Rent & Lease', color: '#0ea5e9', slug: 'RENT' },
  { id: 'cat-2', name: 'Utilities', color: '#8b5cf6', slug: 'UTILITIES' },
  { id: 'cat-3', name: 'Lab Fees', color: '#ef4444', slug: 'LAB_FEES' },
];

type HarnessProps = {
  initialValue?: string;
  onCreateCategory?: (name: string) => void;
};

const CategoryInputHarness: React.FC<HarnessProps> = ({
  initialValue = '',
  onCreateCategory,
}) => {
  const [value, setValue] = useState(initialValue);

  return (
    <ExpenseCategoryInput
      value={value}
      categories={sampleCategories}
      onChange={setValue}
      onCreateCategory={onCreateCategory}
    />
  );
};

afterEach(cleanup);

describe('ExpenseCategoryInput', () => {
  it('fuzzy-matches existing categories with highlighted spans and selects on click', () => {
    render(<CategoryInputHarness />);

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'utl' } });

    const option = screen.getByRole('option');
    expect(option.textContent).toContain('Utilities');
    expect(option.querySelectorAll('mark').length).toBeGreaterThan(0);

    fireEvent.click(option.querySelector('button')!);
    expect((input as HTMLInputElement).value).toBe('Utilities');
  });

  it('shows an Add category panel for non-existing categories and hides it on exact match', () => {
    const onCreate = vi.fn();
    render(<CategoryInputHarness onCreateCategory={onCreate} />);

    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'Biomedical Waste' } });

    const addButton = screen.getByRole('button', {
      name: /Add .Biomedical Waste./i,
    });

    fireEvent.click(addButton);

    expect(onCreate).toHaveBeenCalledWith('Biomedical Waste');
    expect((input as HTMLInputElement).value).toBe('Biomedical Waste');

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'utilities' } });
    expect(screen.queryByRole('button', { name: /Add /i })).toBeNull();
  });
});
