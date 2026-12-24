import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import NumberButtonInput from './NumberButtonInput';

afterEach(cleanup);

describe('NumberButtonInput', () => {
  it('syncs controlled value updates and steps within min/max bounds', () => {
    const onChange = vi.fn();

    const { rerender } = render(
      <NumberButtonInput
        value={1}
        min={1}
        max={3}
        step={1}
        onChange={onChange}
      />,
    );

    const decrement = screen.getByRole('button', { name: 'Decrease quantity' });
    const increment = screen.getByRole('button', { name: 'Increase quantity' });

    const input = screen.getByRole('spinbutton', {
      name: 'Quantity',
    }) as HTMLInputElement;

    expect(input.value).toBe('1');
    expect(decrement.hasAttribute('disabled')).toBe(true);
    expect(increment.hasAttribute('disabled')).toBe(false);

    fireEvent.click(increment);
    expect(onChange).toHaveBeenCalledWith(2);

    rerender(
      <NumberButtonInput
        value={3}
        min={1}
        max={3}
        step={1}
        onChange={onChange}
      />,
    );

    expect(input.value).toBe('3');
    expect(decrement.hasAttribute('disabled')).toBe(false);
    expect(increment.hasAttribute('disabled')).toBe(true);
  });

  it('supports uncontrolled stepping and keyboard spinbutton shortcuts', () => {
    render(<NumberButtonInput defaultValue={2} min={1} max={10} step={2} />);

    const input = screen.getByRole('spinbutton') as HTMLInputElement;

    expect(input.value).toBe('2');

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input.value).toBe('4');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input.value).toBe('2');

    fireEvent.keyDown(input, { key: 'End' });
    expect(input.value).toBe('10');

    fireEvent.keyDown(input, { key: 'Home' });
    expect(input.value).toBe('1');
  });

  it('allows clearing before typing a new number and clamps on blur', () => {
    const onChange = vi.fn();

    render(
      <NumberButtonInput value={2} min={1} max={50} onChange={onChange} />,
    );

    const input = screen.getByRole('spinbutton') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '' } });
    expect(input.value).toBe('');
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'abc' } });
    expect(input.value).toBe('');

    fireEvent.change(input, { target: { value: '25' } });
    expect(onChange).toHaveBeenCalledWith(25);

    fireEvent.change(input, { target: { value: '' } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('preserves explicit htmlFor labels, unit labels, custom button labels, and error state', () => {
    render(
      <div>
        <label htmlFor="order-qty">Order quantity *</label>
        <NumberButtonInput
          id="order-qty"
          value={4}
          min={1}
          unitLabel="pcs"
          aria-invalid={true}
          decrementLabel="Decrease Composite"
          incrementLabel="Increase Composite"
        />
      </div>,
    );

    const input = screen.getByLabelText('Order quantity *') as HTMLInputElement;
    const container = input.parentElement?.parentElement;

    expect(input.value).toBe('4');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(container?.className).toContain('focus-within:border-primary-500');
    expect(container?.className).toContain('focus-within:ring-primary-200');
    expect(container?.className).toContain('border-red-500');
    expect(container?.className).toContain('ring-red-200');
    expect(screen.getByText('pcs')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Decrease Composite' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Increase Composite' }),
    ).toBeTruthy();
  });
});
