import {
  DateRangePicker,
  getDefaultDateRangePresets,
} from '@repo/ui/components';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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

describe('getDefaultDateRangePresets', () => {
  const presets = getDefaultDateRangePresets(new Date(2024, 2, 6, 14, 30));
  const today = new Date(2024, 2, 6);
  const yesterday = new Date(2024, 2, 5);

  it.each([
    ['Today', today, today],
    ['Yesterday', yesterday, yesterday],
    ['Last 7 days', new Date(2024, 1, 29), today],
    ['Last 30 days', new Date(2024, 1, 6), today],
    ['This week', new Date(2024, 2, 4), today],
    ['Last week', new Date(2024, 1, 26), new Date(2024, 2, 3)],
    ['This month', new Date(2024, 2, 1), today],
    ['Last month', new Date(2024, 1, 1), new Date(2024, 1, 29)],
  ])('%s uses inclusive local dates', (label, from, to) => {
    expect(presets).toContainEqual({ label, dateRange: { from, to } });
  });

  it('keeps Sunday in the week that began the previous Monday', () => {
    const sunday = new Date(2023, 0, 1);

    expect(getDefaultDateRangePresets(sunday)).toContainEqual({
      label: 'This week',
      dateRange: { from: new Date(2022, 11, 26), to: sunday },
    });
  });
});

describe('DateRangePicker', () => {
  it('renders the standard presets by default and applies a selected preset', () => {
    const onChange = vi.fn();

    const expected = getDefaultDateRangePresets().find(
      (preset) => preset.label === 'Last 7 days',
    );

    render(<DateRangePicker aria-label="Filter dates" onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Filter dates' }));

    for (const label of [
      'Today',
      'Yesterday',
      'Last 7 days',
      'Last 30 days',
      'This week',
      'Last week',
      'This month',
      'Last month',
    ]) {
      expect(
        screen.getByRole('button', { name: `Select ${label}` }),
      ).toBeTruthy();
    }

    fireEvent.click(screen.getByRole('button', { name: 'Select Last 7 days' }));
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(onChange).toHaveBeenCalledWith(expected?.dateRange);
  });

  it('allows overriding presets or opting out with an empty array', () => {
    const customDate = new Date(2024, 5, 10);

    const { rerender } = render(
      <DateRangePicker
        aria-label="Custom dates"
        presets={[
          {
            label: 'Custom day',
            dateRange: { from: customDate, to: customDate },
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Custom dates' }));
    expect(
      screen.getByRole('button', { name: 'Select Custom day' }),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Select Today' })).toBeNull();

    rerender(<DateRangePicker aria-label="Custom dates" presets={[]} />);
    expect(
      screen.queryByRole('button', { name: 'Select Custom day' }),
    ).toBeNull();
    expect(screen.queryByRole('button', { name: 'Select Today' })).toBeNull();
  });

  it('normalizes a single selected day to an inclusive range on apply', () => {
    const onChange = vi.fn();
    const day = new Date(2024, 2, 15);

    render(
      <DateRangePicker
        aria-label="Single day range"
        defaultValue={{ from: day, to: undefined }}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Single day range' }));
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(onChange).toHaveBeenCalledWith({ from: day, to: day });
  });
});
