import { describe, expect, it } from 'vitest';

import { permissionsFor } from './access';

describe('workspace permissions', () => {
  it.each(['owner', 'admin'] as const)(
    'allows %s to manage the clinic',
    (role) => {
      expect(Object.values(permissionsFor(role)).every(Boolean)).toBe(true);
    },
  );
  it('gives doctors clinical access without financial or physical assets', () => {
    expect(permissionsFor('doctor')).toEqual({
      clinic: true,
      clinicalRecords: true,
      staff: false,
      treatmentsManage: false,
      billing: false,
      finance: false,
      physicalAsset: false,
    });
  });
  it('allows front desk billing and inventory without chart or treasury writes', () => {
    expect(permissionsFor('genStaff')).toEqual({
      clinic: true,
      clinicalRecords: false,
      staff: false,
      treatmentsManage: false,
      billing: true,
      finance: false,
      physicalAsset: true,
    });
  });
});
