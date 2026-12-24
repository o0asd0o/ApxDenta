import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import CompactValue from './CompactValue';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('CompactValue', () => {
  it('renders short notation and reveals the exact value in a tooltip on focus', async () => {
    render(<CompactValue value={159_000} format="currency" fixedDecimals />);

    const trigger = screen.getByText('₱159K');

    expect(trigger.getAttribute('aria-label')).toBe('₱159,000.00');
    expect(trigger.getAttribute('tabindex')).toBe('0');

    fireEvent.focus(trigger);

    expect((await screen.findByRole('tooltip')).textContent).toBe(
      '₱159,000.00',
    );
  });

  it('supports signed compact deltas with exact signed tooltips', async () => {
    render(
      <CompactValue value={90_204} format="currency" signed fixedDecimals />,
    );

    const trigger = screen.getByText('+₱90.2K');

    fireEvent.focus(trigger);

    expect((await screen.findByRole('tooltip')).textContent).toBe(
      '+₱90,204.00',
    );
  });

  it('renders plain text without tooltip trigger attributes below 1,000', () => {
    render(<CompactValue value={500} format="currency" />);

    const text = screen.getByText('₱500');

    expect(text.getAttribute('tabindex')).toBeNull();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});
