import type {
  PeripheralProductFormUnit,
  PeripheralProductFormValues,
} from './form-schema';

export type { PeripheralProductFormUnit } from './form-schema';

export const DEMO_VENDOR_ID = '11111111-1111-1111-1111-111111111111';
export const DEMO_ROOM_ID = '22222222-2222-2222-2222-222222222222';
export const DEMO_STAFF_ID = '33333333-3333-3333-3333-333333333333';

const slugifyForIdentifier = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'UNIT';
  }
  return (
    trimmed
      .toUpperCase()
      .replace(/\s+/g, '-')
      .replace(/[^A-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32) || 'UNIT'
  );
};

const padUnitNumber = (n: number): string => {
  if (n < 10) return `00${n}`;
  if (n < 100) return `0${n}`;
  return String(n);
};

export const generateIdentifierSuggestions = (
  sku: string,
  count: number,
): string[] => {
  const safeCount = Math.max(0, Math.floor(count));
  if (safeCount === 0) return [];
  const slug = slugifyForIdentifier(sku);
  return Array.from({ length: safeCount }, (_, index) => {
    const ordinal = index + 1;
    return `${slug}-${padUnitNumber(ordinal)}`;
  });
};

export const buildDraftUnits = (
  sku: string,
  quantity: number,
): PeripheralProductFormUnit[] => {
  const safeQuantity = Math.max(0, Math.floor(quantity));
  const identifiers = generateIdentifierSuggestions(sku, safeQuantity);
  return identifiers.map((identifier) => ({
    id: '',
    identifier,
    serialNumber: '',
    barcode: '',
    peripheralSetId: '',
  }));
};

export const getDefaultCreateValues = (
  existingFileId: string | null,
): PeripheralProductFormValues => {
  return {
    name: '',
    category: 'MAIN_EQUIPMENT',
    series: '',
    sku: '',
    barcode: '',
    weight: 0,
    description: '',
    purchaseDate: new Date().toISOString().slice(0, 10),
    invoiceNumber: '',
    price: 0,
    quantity: 1,
    vendorId: DEMO_VENDOR_ID,
    roomId: DEMO_ROOM_ID,
    staffId: DEMO_STAFF_ID,
    vendorName: '',
    tags: '',
    status: 'DRAFT',
    assignTo: '',
    fileId: existingFileId ?? '',
    units: buildDraftUnits('', 1),
  };
};

export type DuplicateIdentifierIssue = {
  index: number;
  identifier: string;
};

export const findDuplicateIdentifierIndices = (
  units: ReadonlyArray<{ identifier: string }>,
): DuplicateIdentifierIssue[] => {
  const byKey = new Map<string, number[]>();
  units.forEach((unit, index) => {
    const key = unit.identifier.trim().toLowerCase();
    if (!key) return;
    const list = byKey.get(key) ?? [];
    list.push(index);
    byKey.set(key, list);
  });

  const issues: DuplicateIdentifierIssue[] = [];
  for (const [, indices] of byKey) {
    if (indices.length > 1) {
      for (const index of indices) {
        const value = units[index]?.identifier ?? '';
        issues.push({ index, identifier: value });
      }
    }
  }
  return issues;
};

export type UnitAssignment = {
  id: string;
  peripheralSetId: string | null;
  isActive: boolean;
  lifecycleStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
};

export type QuantityFloor = {
  minQuantity: number;
  assignedActiveUnits: number;
};

export const computeQuantityFloor = (
  units: ReadonlyArray<UnitAssignment>,
): QuantityFloor => {
  const assignedActiveUnits = units.filter(
    (u) =>
      u.peripheralSetId != null && u.isActive && u.lifecycleStatus === 'ACTIVE',
  ).length;
  return {
    minQuantity: Math.max(1, assignedActiveUnits),
    assignedActiveUnits,
  };
};

export const buildCreatePayload = (
  values: PeripheralProductFormValues,
  fileId: string | null,
) => {
  return {
    name: values.name.trim(),
    category: values.category,
    sku: values.sku.trim(),
    barcode: values.barcode?.trim() || undefined,
    weight: values.weight,
    purchaseDate: values.purchaseDate,
    invoiceNumber: values.invoiceNumber?.trim() || undefined,
    price: values.price,
    quantity: values.quantity,
    vendorId: values.vendorId,
    roomId: values.roomId,
    staffId: values.staffId,
    fileId: fileId ?? undefined,
    units: values.units.map((u) => {
      const trimmedSetId = u.peripheralSetId?.trim() || null;
      return {
        identifier: u.identifier.trim(),
        serialNumber: u.serialNumber?.trim() || undefined,
        barcode: u.barcode?.trim() || undefined,
        lifecycleStatus: 'ACTIVE' as const,
        peripheralSetId: trimmedSetId,
      };
    }),
  };
};

export const buildEditPayload = (
  values: PeripheralProductFormValues,
  fileId: string | null,
) => {
  return {
    name: values.name.trim(),
    category: values.category,
    sku: values.sku.trim(),
    barcode: values.barcode?.trim() || undefined,
    weight: values.weight,
    purchaseDate: values.purchaseDate,
    invoiceNumber: values.invoiceNumber?.trim() || undefined,
    price: values.price,
    quantity: values.quantity,
    vendorId: values.vendorId,
    roomId: values.roomId,
    staffId: values.staffId,
    fileId: fileId ?? undefined,
    units: values.units.map((u) => {
      const trimmedSetId = u.peripheralSetId?.trim() || null;
      const id = u.id?.trim() || undefined;
      return {
        id,
        identifier: u.identifier.trim(),
        serialNumber: u.serialNumber?.trim() || undefined,
        barcode: u.barcode?.trim() || undefined,
        lifecycleStatus: 'ACTIVE' as const,
        peripheralSetId: trimmedSetId,
      };
    }),
  };
};
