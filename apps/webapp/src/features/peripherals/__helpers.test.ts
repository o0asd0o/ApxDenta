import { describe, expect, it } from 'vitest';
import type { PeripheralUnit } from '@repo/schemas';
import {
  formatAssetValue,
  formatCompactAssetValue,
  formatUnitCounts,
  getPeripheralDisplayStatus,
  getPeripheralUnitDisplayStatus,
  peripheralDisplayStatusLabel,
  peripheralUnitDisplayStatusLabel,
} from './__helpers';

const makeUnit = (overrides: Partial<PeripheralUnit>): PeripheralUnit => ({
  id: overrides.id ?? 'unit-id',
  peripheralSetId: null,
  isActive: true,
  lifecycleStatus: 'ACTIVE',
  ...overrides,
});

describe('peripheral helper formatters', () => {
  it('formats asset value as USD with two decimal places', () => {
    expect(formatAssetValue(1234.5)).toBe('$1,234.50');
    expect(formatAssetValue(0)).toBe('$0.00');
    expect(formatAssetValue(0.1 + 0.2)).toBe('$0.30');
  });

  it('falls back to zero when the value is non-finite', () => {
    expect(formatAssetValue(Number.NaN)).toBe('$0.00');
    expect(formatCompactAssetValue(Number.POSITIVE_INFINITY)).toBe('$0');
  });

  it('formats compact asset values with one decimal max', () => {
    expect(formatCompactAssetValue(1500)).toMatch(/\$1\.5K/);
    expect(formatCompactAssetValue(1_500_000)).toMatch(/\$1\.5M/);
  });

  it('composes unit count summary strings', () => {
    expect(
      formatUnitCounts({
        totalUnits: 10,
        assignedUnits: 4,
        unassignedUnits: 6,
      }),
    ).toBe('4/10 assigned · 6 free');
  });
});

describe('peripheral status derivation', () => {
  it('reports DRAFT when no active unit exists', () => {
    expect(
      getPeripheralDisplayStatus([
        makeUnit({ isActive: false, lifecycleStatus: 'ACTIVE' }),
        makeUnit({ lifecycleStatus: 'DRAFT' }),
      ]),
    ).toBe('DRAFT');
  });

  it('reports USED when any active unit is assigned', () => {
    expect(
      getPeripheralDisplayStatus([
        makeUnit({ peripheralSetId: 'set-A' }),
        makeUnit({ peripheralSetId: null }),
      ]),
    ).toBe('USED');
  });

  it('reports NOT_USED when all active units are unassigned', () => {
    expect(
      getPeripheralDisplayStatus([
        makeUnit({ peripheralSetId: null }),
        makeUnit({ peripheralSetId: null }),
      ]),
    ).toBe('NOT_USED');
  });

  it('ignores archived units when aggregating status', () => {
    expect(
      getPeripheralDisplayStatus([
        makeUnit({ isActive: false, peripheralSetId: 'set-A' }),
        makeUnit({ peripheralSetId: null }),
      ]),
    ).toBe('NOT_USED');
  });
});

describe('peripheral unit status derivation', () => {
  it('returns DRAFT for DRAFT lifecycle units', () => {
    expect(
      getPeripheralUnitDisplayStatus(
        makeUnit({ lifecycleStatus: 'DRAFT' }),
      ),
    ).toBe('DRAFT');
  });

  it('returns ARCHIVED when isActive is false', () => {
    expect(
      getPeripheralUnitDisplayStatus(makeUnit({ isActive: false })),
    ).toBe('ARCHIVED');
  });

  it('returns USED when active and assigned', () => {
    expect(
      getPeripheralUnitDisplayStatus(
        makeUnit({ isActive: true, peripheralSetId: 'set-A' }),
      ),
    ).toBe('USED');
  });

  it('returns NOT_USED when active and unassigned', () => {
    expect(
      getPeripheralUnitDisplayStatus(
        makeUnit({ isActive: true, peripheralSetId: null }),
      ),
    ).toBe('NOT_USED');
  });
});

describe('peripheral status labels', () => {
  it('returns human-readable labels for display statuses', () => {
    expect(peripheralDisplayStatusLabel('DRAFT')).toBe('Draft');
    expect(peripheralDisplayStatusLabel('USED')).toBe('In Use');
    expect(peripheralDisplayStatusLabel('NOT_USED')).toBe('Available');
  });

  it('returns human-readable labels for unit display statuses', () => {
    expect(peripheralUnitDisplayStatusLabel('DRAFT')).toBe('Draft');
    expect(peripheralUnitDisplayStatusLabel('USED')).toBe('In Use');
    expect(peripheralUnitDisplayStatusLabel('NOT_USED')).toBe('Available');
    expect(peripheralUnitDisplayStatusLabel('ARCHIVED')).toBe('Archived');
  });
});
