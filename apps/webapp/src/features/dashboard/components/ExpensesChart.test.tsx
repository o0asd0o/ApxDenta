import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DashboardExpenses } from '../__types';
import ExpensesChart from './ExpensesChart';

const mockExpenses: DashboardExpenses = {
  totalExpense: 183000,
  breakdown: [
    {
      category: 'RENT',
      label: 'Rent & Lease',
      color: '#0ea5e9',
      amount: 95255,
      percentage: 52.1,
    },
    {
      category: 'LAB_FEES',
      label: 'Lab Fees',
      color: '#ef4444',
      amount: 26800,
      percentage: 14.6,
    },
  ],
  topExpenses: [
    {
      category: 'RENT',
      label: 'Rent & Lease',
      color: '#0ea5e9',
      amount: 95255,
      percentage: 52.1,
    },
    {
      category: 'LAB_FEES',
      label: 'Lab Fees',
      color: '#ef4444',
      amount: 26800,
      percentage: 14.6,
    },
  ],
};

function getZIndexClass(element: Element | null): number {
  if (!element) return -1;

  const match = element.className
    .toString()
    .match(/(?:^|\s)z-(?:\[(\d+)\]|(\d+))(?=\s|$)/);

  return match ? Number(match[1] ?? match[2]) : 0;
}

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 140,
    height: 140,
    top: 0,
    left: 0,
    right: 140,
    bottom: 140,
    x: 0,
    y: 0,
    toJSON: () => {},
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('ExpensesChart', () => {
  it('stacks the chart hover tooltip above the center total overlay while keeping the center total interactive', async () => {
    const { container } = render(
      <ExpensesChart data={mockExpenses} isLoading={false} />,
    );

    const tooltipWrapper = container.querySelector<HTMLElement>(
      '.recharts-tooltip-wrapper',
    );

    const centerTotalLabel = screen.getByText('Total Expense');
    const centerOverlay = centerTotalLabel.parentElement;

    expect(tooltipWrapper).toBeTruthy();
    expect(centerOverlay).toBeTruthy();

    const tooltipZIndex = Number(tooltipWrapper?.style.zIndex || 0);
    const centerOverlayZIndex = getZIndexClass(centerOverlay);

    expect(tooltipZIndex).toBeGreaterThan(centerOverlayZIndex);

    const totalValueTrigger = screen.getByText('₱183K');
    fireEvent.focus(totalValueTrigger);

    expect((await screen.findByRole('tooltip')).textContent).toBe('₱183,000');
  });
});
