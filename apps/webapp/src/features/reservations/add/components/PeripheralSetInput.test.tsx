// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { PeripheralSetOption } from '../../components/__types';
import PeripheralSetInput from './PeripheralSetInput';

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
});

afterEach(() => {
  cleanup();
});

const sampleSets: PeripheralSetOption[] = [
  {
    id: '111111-chair-a',
    name: 'Chair Suite',
    isActive: true,
    isAvailable: true,
    assignedUnits: [
      {
        id: 'unit-1',
        identifier: 'CH-01',
        peripheralName: 'Treatment Chair',
        peripheralSku: 'SKU-CH-1',
      },
      {
        id: 'unit-2',
        identifier: 'SN-4042',
        peripheralName: 'Ultrasonic Scaler',
        peripheralSku: 'SKU-SC-1',
      },
    ],
  },
  {
    id: '222222-chair-b',
    name: 'Chair Suite',
    isActive: true,
    isAvailable: false,
    assignedUnits: [
      {
        id: 'unit-3',
        identifier: 'XR-99',
        peripheralName: 'Intraoral X-Ray',
        peripheralSku: 'SKU-XR-1',
      },
    ],
  },
  {
    id: 'aaaaaa-dup-empty-1',
    name: 'Updated PeripheralSet Name',
    isActive: true,
    isAvailable: true,
    assignedUnits: [],
  },
  {
    id: 'bbbbbb-dup-empty-2',
    name: 'Updated PeripheralSet Name',
    isActive: true,
    isAvailable: true,
    assignedUnits: [],
  },
  {
    id: '333333-long-name',
    name: 'Test PeripheralSet archive-batch-a 1781275430220-very-long-identifier',
    isActive: true,
    isAvailable: true,
    assignedUnits: [],
  },
];

describe('PeripheralSetInput', () => {
  it('differentiates similar peripheral sets by assigned units and disambiguates identical empty sets', () => {
    render(<PeripheralSetInput peripheralSets={sampleSets} />);

    fireEvent.click(
      screen.getByRole('button', { name: /select peripheral set/i }),
    );

    expect(
      screen.getByText(
        '2 units · Treatment Chair (CH-01), Ultrasonic Scaler (SN-4042)',
      ),
    ).toBeTruthy();
    expect(screen.getByText('1 unit · Intraoral X-Ray (XR-99)')).toBeTruthy();
    expect(screen.getByText('No units assigned · #aaaaaa')).toBeTruthy();
    expect(screen.getByText('No units assigned · #bbbbbb')).toBeTruthy();
  });

  it('assigns unique cmdk values so hovering duplicate-name sets highlights only one row', () => {
    render(<PeripheralSetInput peripheralSets={sampleSets} />);

    fireEvent.click(
      screen.getByRole('button', { name: /select peripheral set/i }),
    );

    const options = screen.getAllByRole('option');
    const dataValues = options.map((opt) => opt.getAttribute('data-value'));
    expect(new Set(dataValues).size).toBe(sampleSets.length);

    const dupOptions = options.filter((opt) =>
      opt.textContent?.includes('Updated PeripheralSet Name'),
    );
    expect(dupOptions).toHaveLength(2);

    const secondDup = dupOptions[1];
    expect(secondDup).toBeDefined();
    if (secondDup) {
      fireEvent.pointerMove(secondDup);
    }
    expect(dupOptions[0]?.getAttribute('data-selected')).toBe('false');
    expect(dupOptions[1]?.getAttribute('data-selected')).toBe('true');
  });

  it('filters peripheral sets by assigned unit identifier and product name', () => {
    render(<PeripheralSetInput peripheralSets={sampleSets} />);

    fireEvent.click(
      screen.getByRole('button', { name: /select peripheral set/i }),
    );

    const searchInput = screen.getByPlaceholderText(
      /search peripheral set or unit/i,
    );
    fireEvent.change(searchInput, { target: { value: 'SN-4042' } });

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]?.textContent).toContain('Ultrasonic Scaler (SN-4042)');
  });

  it('selects the exact peripheral set and renders its assigned units below the input', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <PeripheralSetInput peripheralSets={sampleSets} onChange={onChange} />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: /select peripheral set/i }),
    );
    const targetOption = screen
      .getByText(
        '2 units · Treatment Chair (CH-01), Ultrasonic Scaler (SN-4042)',
      )
      .closest('[role="option"]');
    expect(targetOption).not.toBeNull();
    if (targetOption) {
      fireEvent.click(targetOption);
    }

    expect(onChange).toHaveBeenCalledWith('111111-chair-a');

    rerender(
      <PeripheralSetInput
        value="111111-chair-a"
        peripheralSets={sampleSets}
        onChange={onChange}
      />,
    );

    const unitsSummary = screen.getByTestId('selected-peripheral-set-units');
    expect(
      within(unitsSummary).getByText('Treatment Chair (CH-01)'),
    ).toBeTruthy();
    expect(
      within(unitsSummary).getByText('Ultrasonic Scaler (SN-4042)'),
    ).toBeTruthy();
  });

  it('keeps status badges and checkmark non-shrinking inside min-w-0 flex rows so alignment stays consistent', () => {
    render(<PeripheralSetInput peripheralSets={sampleSets} />);

    fireEvent.click(
      screen.getByRole('button', { name: /select peripheral set/i }),
    );

    const options = screen.getAllByRole('option');
    for (const option of options) {
      const contentWrapper = option.firstElementChild;
      expect(contentWrapper?.className).toContain('min-w-0');
      expect(contentWrapper?.className).toContain('flex-1');

      const statusBadge = option.querySelector('[data-peripheral-set-status]');
      expect(statusBadge?.className).toContain('shrink-0');
      expect(statusBadge?.className).toContain('whitespace-nowrap');

      const checkIcon = option.lastElementChild;
      expect(checkIcon?.tagName.toLowerCase()).toBe('svg');
      expect(checkIcon?.getAttribute('class')).toContain('shrink-0');
    }
  });
});
