export type PeripheralDisplayStatus = 'DRAFT' | 'USED' | 'NOT_USED';

export type PeripheralUnitDisplayStatus =
  | 'DRAFT'
  | 'USED'
  | 'NOT_USED'
  | 'ARCHIVED';

export interface PeripheralUnit {
  id: string;
  peripheralSetId: string | null;
  isActive: boolean;
  lifecycleStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
}

export function getPeripheralDisplayStatus(
  units: PeripheralUnit[],
): PeripheralDisplayStatus {
  const activeUnits = units.filter(
    (u) => u.lifecycleStatus === 'ACTIVE' && u.isActive,
  );

  if (activeUnits.length === 0) {
    return 'DRAFT';
  }

  const hasAssigned = activeUnits.some((u) => u.peripheralSetId != null);

  if (hasAssigned) {
    return 'USED';
  }

  return 'NOT_USED';
}

export function getPeripheralUnitDisplayStatus(
  unit: PeripheralUnit,
): PeripheralUnitDisplayStatus {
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
