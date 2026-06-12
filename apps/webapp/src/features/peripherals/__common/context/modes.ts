export type PeripheralProductActionMode =
  | 'update-product'
  | 'archive-product'
  | 'multi-archive-product'
  | 'view-product';

export type PeripheralSetActionMode =
  | 'update-set'
  | 'archive-set'
  | 'multi-archive-set';

export type PeripheralUnitActionMode = 'archive-unit';

export type PeripheralActionMode =
  | PeripheralProductActionMode
  | PeripheralSetActionMode
  | PeripheralUnitActionMode;

export const peripheralUpdateModes = [
  'update-product',
  'update-set',
] as const satisfies readonly PeripheralActionMode[];

export const peripheralArchiveModes = [
  'archive-product',
  'archive-unit',
  'archive-set',
] as const satisfies readonly PeripheralActionMode[];

export const peripheralMultiArchiveModes = [
  'multi-archive-product',
  'multi-archive-set',
] as const satisfies readonly PeripheralActionMode[];

export const peripheralViewModes = [
  'view-product',
] as const satisfies readonly PeripheralActionMode[];

const isModeIn = <TMode extends PeripheralActionMode>(
  mode: PeripheralActionMode | undefined,
  modes: readonly TMode[],
): mode is TMode => {
  if (!mode) {
    return false;
  }

  return modes.includes(mode as TMode);
};

export const isPeripheralUpdateMode = (
  mode: PeripheralActionMode | undefined,
): mode is (typeof peripheralUpdateModes)[number] => {
  return isModeIn(mode, peripheralUpdateModes);
};

export const isPeripheralArchiveMode = (
  mode: PeripheralActionMode | undefined,
): mode is (typeof peripheralArchiveModes)[number] => {
  return isModeIn(mode, peripheralArchiveModes);
};

export const isPeripheralMultiArchiveMode = (
  mode: PeripheralActionMode | undefined,
): mode is (typeof peripheralMultiArchiveModes)[number] => {
  return isModeIn(mode, peripheralMultiArchiveModes);
};

export const isPeripheralViewMode = (
  mode: PeripheralActionMode | undefined,
): mode is (typeof peripheralViewModes)[number] => {
  return isModeIn(mode, peripheralViewModes);
};
