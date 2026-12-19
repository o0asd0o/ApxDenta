import type { DatabaseInstance } from '@/db';
import {
  type PeripheralUnit as DisplayPeripheralUnit,
  getPeripheralDisplayStatus,
  getPeripheralUnitDisplayStatus,
} from '@repo/schemas';
import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

/**
 * Returns a single peripheral product (scoped to the current organization)
 * with its full unit set and the optional joined references the View Sheet
 * needs: file (image), room, vendor, staff, and the unit's assigned
 * PeripheralSet.
 *
 * Throws via `executeTakeFirst()` returning undefined; the handler converts
 * to a typed NOT_FOUND error.
 */
export const getPeripheralProduct = async (
  db: DatabaseInstance,
  { id, organizationId }: { id: string; organizationId: string },
) => {
  return db
    .selectFrom('Peripheral')
    .selectAll()
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.id', 'File.url', 'File.name'])
          .whereRef('File.id', '=', 'Peripheral.attachmentId'),
      ).as('attachment'),
    )
    .where('Peripheral.id', '=', id)
    .where('Peripheral.organizationId', '=', organizationId)
    .select((eb) => {
      return jsonArrayFrom(
        eb
          .selectFrom('PeripheralUnit')
          .selectAll()
          .whereRef('PeripheralUnit.peripheralId', '=', 'Peripheral.id')
          .orderBy('PeripheralUnit.createdAt', 'asc')
          .select((ieb) => {
            return jsonObjectFrom(
              ieb
                .selectFrom('PeripheralSet')
                .select([
                  'PeripheralSet.id',
                  'PeripheralSet.name',
                  'PeripheralSet.isActive',
                ])
                .whereRef(
                  'PeripheralSet.id',
                  '=',
                  'PeripheralUnit.peripheralSetId',
                )
                .where('PeripheralSet.organizationId', '=', organizationId),
            ).as('assignedSet');
          }),
      ).as('units');
    })
    .select((eb) => {
      return jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.id', 'File.url', 'File.thumb'])
          .whereRef('File.id', '=', 'Peripheral.fileId'),
      ).as('file');
    })
    .select((eb) => {
      return jsonObjectFrom(
        eb
          .selectFrom('Room')
          .select(['Room.id', 'Room.name', 'Room.description'])
          .whereRef('Room.id', '=', 'Peripheral.roomId'),
      ).as('room');
    })
    .select((eb) => {
      return jsonObjectFrom(
        eb
          .selectFrom('Vendor')
          .select(['Vendor.id', 'Vendor.name', 'Vendor.shortName'])
          .whereRef('Vendor.id', '=', 'Peripheral.vendorId')
          .where('Vendor.organizationId', '=', organizationId),
      ).as('vendor');
    })
    .select((eb) => {
      return jsonObjectFrom(
        eb
          .selectFrom('Staff')
          .select(['Staff.id', 'Staff.firstName', 'Staff.lastName'])
          .whereRef('Staff.id', '=', 'Peripheral.staffId')
          .where('Staff.organizationId', '=', organizationId),
      ).as('staff');
    })
    .executeTakeFirst();
};

/**
 * Decorates a raw detail row with the same aggregate fields the list query
 * exposes (totalUnits / assignedUnits / unassignedUnits / displayStatus /
 * assetValue) plus a per-unit `displayStatus` so the UI can render
 * the inventory view sheet without re-deriving the rule.
 */
export const decoratePeripheralProductDetail = <
  T extends {
    units: (DisplayPeripheralUnit & {
      assignedSet?: { id: string; name: string; isActive: boolean } | null;
    })[];
    price: number;
    quantity: number;
  },
>(
  row: T,
): T & {
  totalUnits: number;
  assignedUnits: number;
  unassignedUnits: number;
  displayStatus: ReturnType<typeof getPeripheralDisplayStatus>;
  assetValue: number;
  units: (T['units'][number] & {
    displayStatus: ReturnType<typeof getPeripheralUnitDisplayStatus>;
  })[];
} => {
  const units = row.units;
  const activeUnits = units.filter(
    (u) => u.lifecycleStatus === 'ACTIVE' && u.isActive,
  );
  const assignedUnits = activeUnits.filter((u) => u.peripheralSetId != null);
  return {
    ...row,
    totalUnits: units.length,
    assignedUnits: assignedUnits.length,
    unassignedUnits: activeUnits.length - assignedUnits.length,
    displayStatus: getPeripheralDisplayStatus(units),
    assetValue: row.price * row.quantity,
    units: units.map((u) => ({
      ...u,
      displayStatus: getPeripheralUnitDisplayStatus(u),
    })),
  };
};
