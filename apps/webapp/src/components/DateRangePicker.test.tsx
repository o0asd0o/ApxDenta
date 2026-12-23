import {
  DateRangePicker,
  getDefaultDateRangePresets,
} from '@repo/ui/components';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const setViewportWidth = (width: number) => {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  });
};

beforeEach(() => {
  setViewportWidth(1024);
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
  setViewportWidth(1024);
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
  it('renders the standard presets by default and applies a selected preset immediately', () => {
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

    expect(onChange).toHaveBeenCalledWith(expected?.dateRange);
    expect(screen.queryByRole('button', { name: 'Apply' })).toBeNull();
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

  it('opens a single-month modal dialog on mobile and keeps Apply visible after setting a range', () => {
    setViewportWidth(390);
    const onChange = vi.fn();

    const firstRange = {
      from: new Date(2026, 10, 24),
      to: new Date(2026, 11, 23),
    };

    const { rerender } = render(
      <DateRangePicker
        aria-label="Mobile range"
        presets={[
          { label: 'Last 30 days', dateRange: firstRange },
          {
            label: 'Last month',
            dateRange: {
              from: new Date(2026, 10, 1),
              to: new Date(2026, 10, 30),
            },
          },
        ]}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Mobile range' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getAllByRole('grid')).toHaveLength(1);
    expect(
      within(dialog).getByRole('button', { name: 'Go to previous month' }),
    ).toBeTruthy();
    expect(
      within(dialog).getByRole('button', { name: 'Go to next month' }),
    ).toBeTruthy();

    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Select Last 30 days' }),
    );

    expect(onChange).toHaveBeenCalledWith(firstRange);
    expect(screen.queryByRole('dialog')).toBeNull();

    rerender(
      <DateRangePicker
        aria-label="Mobile range"
        value={firstRange}
        presets={[
          { label: 'Last 30 days', dateRange: firstRange },
          {
            label: 'Last month',
            dateRange: {
              from: new Date(2026, 10, 1),
              to: new Date(2026, 10, 30),
            },
          },
        ]}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Mobile range' }));
    const reopenedDialog = screen.getByRole('dialog');
    expect(within(reopenedDialog).getByText('November 2026')).toBeTruthy();
    expect(
      within(reopenedDialog).getByRole('button', { name: 'Apply' }),
    ).toBeTruthy();
    expect(
      within(reopenedDialog).getByRole('button', { name: 'Cancel' }),
    ).toBeTruthy();
  });

  it('keeps the selected end month visible when picking a cross-month range on mobile', () => {
    setViewportWidth(390);
    const onChange = vi.fn();

    render(
      <DateRangePicker
        aria-label="Cross month range"
        defaultValue={{ from: new Date(2026, 10, 10), to: undefined }}
        presets={[]}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cross month range' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('November 2026')).toBeTruthy();

    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Go to next month' }),
    );
    expect(within(dialog).getByText('December 2026')).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('gridcell', { name: '15' }));
    expect(within(dialog).getByText('December 2026')).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledWith({
      from: new Date(2026, 10, 10),
      to: new Date(2026, 11, 15),
    });
  });
});
