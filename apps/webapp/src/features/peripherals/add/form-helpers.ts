import type {
  PeripheralProductFormUnit,
  PeripheralProductFormValues,
} from './form-schema';

export type { PeripheralProductFormUnit } from './form-schema';

const slugifyForIdentifier = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'UNIT';
  }
  return trimmed
    .toUpperCase()
    .replace(/\s+/g, '-')
    .replace(/[^A-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32) || 'UNIT';
};

const padUnitNumber = (n: number): string => {
  if (n < 10) return `00${n}`;
  if (n < 100) return `0${n}`;
  return String(n);
};

/**
 * Returns N identifier suggestions of the form `<sku>-001`, `<sku>-002`,
 * ... `<sku>-NNN`. Empty or whitespace-only SKU falls back to `UNIT-NNN`.
 *
 * Existing identifiers (for example when adding one more unit to a product
 * that already has identifiers) are not deduplicated here — the caller is
 * expected to merge the result with existing identifiers and pass through
 * the schema's duplicate validator to flag conflicts.
 */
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

export type DuplicateIdentifierIssue = {
  index: number;
  identifier: string;
};

/**
 * Returns the indices of units that share an identifier with at least one
 * other unit. Case-insensitive because the server stores the identifier
 * verbatim but the "duplicate" check should match visually-identical tags
 * regardless of casing.
 */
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
  /** Minimum quantity that does not orphan any active assigned unit. */
  minQuantity: number;
  /** Number of active units currently assigned to a set. */
  assignedActiveUnits: number;
};

/**
 * Computes the lowest quantity value the form should accept without
 * orphaning units that are currently assigned to a PeripheralSet.
 *
 * The "active unit" definition intentionally mirrors
 * `getPeripheralUnitDisplayStatus`: a unit is considered active for
 * aggregate counting when it is `lifecycleStatus === 'ACTIVE' &&
 * isActive`. Draft and archived units are ignored — draft units do not
 * yet participate in scheduling and archived units are hidden from the
 * default active lists. Assigned units are never auto-removed by a
 * quantity reduction, so the floor is `max(1, assignedActiveUnits)`.
 */
export const computeQuantityFloor = (
  units: ReadonlyArray<UnitAssignment>,
): QuantityFloor => {
  const assignedActiveUnits = units.filter(
    (u) =>
      u.peripheralSetId != null &&
      u.isActive &&
      u.lifecycleStatus === 'ACTIVE',
  ).length;
  return {
    minQuantity: Math.max(1, assignedActiveUnits),
    assignedActiveUnits,
  };
};

/**
 * Normalizes a PeripheralProductFormValues object so it can be sent to the
 * server. The server schema treats `weight` and `price` as non-negative
 * numbers; the form already enforces that. Empty optional strings are
 * converted to `null` for the `barcode` and `invoiceNumber` columns.
 *
 * The per-unit `peripheralSetId` is preserved when set so create-with-
 * assignment actually persists the assignment. Empty / whitespace values
 * are normalized to `null` so the server treats them as unassigned.
 */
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

/**
 * Builds the routed edit form's payload. Unlike the legacy assignment-only
 * path, the edit form carries the full `units` array (with optional `id`
 * for existing rows). The server upserts by id, inserts new rows for
 * entries without an id, and soft-archives any existing row that is
 * missing from the array.
 *
 * `id` is forwarded only when non-empty so the server's UUID schema does
 * not reject an empty string.
 */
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
