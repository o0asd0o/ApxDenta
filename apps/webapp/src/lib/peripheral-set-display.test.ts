import { describe, expect, it } from 'vitest';

import {
  formatPeripheralSetSubtitle,
  formatPeripheralSetTriggerMeta,
  formatPeripheralUnitLabel,
  getAmbiguousPeripheralSetIds,
  getPeripheralSetSearchKeywords,
} from './peripheral-set-display';

describe('peripheral-set-display', () => {
  it('formats a unit label with identifier unless already contained in the name', () => {
    expect(
      formatPeripheralUnitLabel({
        id: 'u1',
        identifier: 'SN-4042',
        peripheralName: 'Ultrasonic Scaler',
      }),
    ).toBe('Ultrasonic Scaler (SN-4042)');

    expect(
      formatPeripheralUnitLabel({
        id: 'u2',
        identifier: 'SN-4042',
        peripheralName: 'Ultrasonic Scaler SN-4042',
      }),
    ).toBe('Ultrasonic Scaler SN-4042');
  });

  it('builds a concise unit subtitle with overflow count', () => {
    const subtitle = formatPeripheralSetSubtitle({
      id: '11111111-aaaa-bbbb-cccc-000000000001',
      name: 'Chair 1',
      assignedUnits: [
        { id: 'u1', identifier: 'CH-01', peripheralName: 'Treatment Chair' },
        { id: 'u2', identifier: 'SC-01', peripheralName: 'Ultrasonic Scaler' },
        { id: 'u3', identifier: 'XR-01', peripheralName: 'Intraoral X-Ray' },
      ],
    });

    expect(subtitle).toBe(
      '3 units · Treatment Chair (CH-01), Ultrasonic Scaler (SC-01) +1 more',
    );
  });

  it('falls back to description or empty copy when no units are assigned', () => {
    expect(
      formatPeripheralSetSubtitle({
        id: 'set-empty-desc',
        name: 'Overflow Room',
        description: 'North wing chair',
        assignedUnits: [],
      }),
    ).toBe('No units assigned · North wing chair');

    expect(
      formatPeripheralSetSubtitle({
        id: 'set-empty',
        name: 'Overflow Room',
        assignedUnits: [],
      }),
    ).toBe('No units assigned');
  });

  it('only flags sets as ambiguous when both name and unit subtitle collide', () => {
    const ambiguous = getAmbiguousPeripheralSetIds([
      {
        id: 'aaaa11-set',
        name: 'Dental Suite',
        assignedUnits: [
          { id: 'u1', identifier: 'SC-01', peripheralName: 'Scaler' },
        ],
      },
      {
        id: 'bbbb22-set',
        name: 'Dental Suite',
        assignedUnits: [
          { id: 'u2', identifier: 'SC-02', peripheralName: 'Scaler' },
        ],
      },
      {
        id: 'cccc33-set',
        name: 'Updated PeripheralSet Name',
        assignedUnits: [],
      },
      {
        id: 'dddd44-set',
        name: 'Updated PeripheralSet Name',
        assignedUnits: [],
      },
    ]);

    expect(ambiguous.has('aaaa11-set')).toBe(false);
    expect(ambiguous.has('bbbb22-set')).toBe(false);
    expect(ambiguous.has('cccc33-set')).toBe(true);
    expect(ambiguous.has('dddd44-set')).toBe(true);
  });

  it('formats trigger meta with unit count and optional short id', () => {
    expect(
      formatPeripheralSetTriggerMeta({
        id: 'abcdef1234',
        name: 'Chair 1',
        assignedUnits: [
          { id: 'u1', identifier: 'CH-01', peripheralName: 'Chair' },
        ],
      }),
    ).toBe('1 unit');

    expect(
      formatPeripheralSetTriggerMeta(
        { id: 'abcdef1234', name: 'Empty Set', assignedUnits: [] },
        { showShortId: true },
      ),
    ).toBe('#abcdef');
  });

  it('includes peripheral names, unit identifiers, and SKUs in search keywords', () => {
    const keywords = getPeripheralSetSearchKeywords({
      id: 'abcdef1234',
      name: 'Chair 1',
      description: 'Primary chair',
      assignedUnits: [
        {
          id: 'u1',
          identifier: 'SN-4042',
          peripheralName: 'Ultrasonic Scaler',
          peripheralSku: 'SKU-SCALER',
        },
      ],
    });

    expect(keywords).toEqual([
      'Chair 1',
      'Primary chair',
      'Ultrasonic Scaler',
      'SN-4042',
      'SKU-SCALER',
    ]);
  });
});
