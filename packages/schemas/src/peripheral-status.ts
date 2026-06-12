// ----------------------------------------------------------------
// Status types
// ----------------------------------------------------------------

export type PeripheralDisplayStatus = 'DRAFT' | 'USED' | 'NOT_USED';
export type PeripheralUnitDisplayStatus = 'DRAFT' | 'USED' | 'NOT_USED' | 'ARCHIVED';

// ----------------------------------------------------------------
// Domain types (minimal, framework-agnostic)
// ----------------------------------------------------------------

export interface PeripheralUnit {
  id: string;
  peripheralSetId: string | null;
  isActive: boolean;
  lifecycleStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
}

// ----------------------------------------------------------------
// Pure status derivation helpers
// ----------------------------------------------------------------

/**
 * Returns the display status for a Peripheral product based on its units.
 * - 'DRAFT' if no ACTIVE + isActive unit exists
 * - 'USED' if at least one ACTIVE + isActive unit has a peripheralSetId
 * - 'NOT_USED' otherwise
 */
export function getPeripheralDisplayStatus(units: PeripheralUnit[]): PeripheralDisplayStatus {
  const activeUnits = units.filter((u) => u.lifecycleStatus === 'ACTIVE' && u.isActive);

  if (activeUnits.length === 0) {
    return 'DRAFT';
  }

  const hasAssigned = activeUnits.some((u) => u.peripheralSetId != null);
  if (hasAssigned) {
    return 'USED';
  }

  return 'NOT_USED';
}

/**
 * Returns the display status for a single PeripheralUnit.
 * - 'DRAFT' when lifecycleStatus is 'DRAFT'
 * - 'USED' when unit.isActive and unit.peripheralSetId is non-null
 * - 'NOT_USED' when unit.isActive and unit.peripheralSetId is null
 * - 'ARCHIVED' when unit.isActive is false
 */
export function getPeripheralUnitDisplayStatus(unit: PeripheralUnit): PeripheralUnitDisplayStatus {
  if (unit.lifecycleStatus === 'DRAFT') {
    return 'DRAFT';
  }

  if (!unit.isActive) {
    return 'ARCHIVED';
  }

  if (unit.peripheralSetId != null) {
    return 'USED';
  }

  return 'NOT_USED';
}
