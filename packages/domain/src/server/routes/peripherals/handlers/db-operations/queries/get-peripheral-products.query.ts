import { executeWithOffsetPagination } from '@/server/utils/pagination';
import {
  getPeripheralDisplayStatus,
  type PeripheralUnit as DisplayPeripheralUnit,
} from '@repo/schemas';
import { jsonArrayFrom } from 'kysely/helpers/postgres';
import type { GetPeripheralProductsParams } from '../../get-peripheral-products';

/**
 * Lists peripheral products scoped to the current organization with aggregate
 * unit counts (total / assigned / unassigned), derived display status, and
 * computed asset value (price * quantity).
 *
 * Defaults to active products only (`isActive = true`). The `statusIn` filter
 * selects products that have at least one unit whose `lifecycleStatus` matches
 * one of the supplied values.
 */
export const getPeripheralProducts = async ({
  ctx,
  input,
}: GetPeripheralProductsParams) => {
  const { db, organizationId } = ctx;

  let query = db
    .selectFrom('Peripheral')
    .selectAll()
    .where('Peripheral.organizationId', '=', organizationId)
    .where('Peripheral.isActive', '=', true)
    .select((eb) => {
      return jsonArrayFrom(
        eb
          .selectFrom('PeripheralUnit')
          .selectAll()
          .whereRef('PeripheralUnit.peripheralId', '=', 'Peripheral.id')
          .orderBy('PeripheralUnit.createdAt', 'asc'),
      ).as('units');
    });

  if (input.search) {
    const search = input.search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['Peripheral.name']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Peripheral.sku']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Peripheral.category']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Peripheral.invoiceNumber']), 'like', `%${search}%`),
      ]),
    );
  }

  // statusIn filter: keep products that have at least one unit whose
  // lifecycleStatus is in the supplied list.
  if (input.statusIn && input.statusIn.length > 0) {
    const statuses = input.statusIn;
    query = query.where(({ exists, selectFrom }) =>
      exists(
        selectFrom('PeripheralUnit')
          .select('PeripheralUnit.id')
          .whereRef('PeripheralUnit.peripheralId', '=', 'Peripheral.id')
          .where('PeripheralUnit.lifecycleStatus', 'in', statuses),
      ),
    );
  }

  if (input.orderBy) {
    query = query.orderBy(input.orderBy.field, input.orderBy.direction);
  } else {
    query = query.orderBy('Peripheral.createdAt', 'desc');
  }

  if (input.perPage) {
    return executeWithOffsetPagination(query, {
      page: input.page || 1,
      perPage: input.perPage,
      excludeTotalCount: input.excludeTotalCount,
    });
  }

  const items = await query.execute();

  return {
    items,
    hasNextPage: false,
    hasPrevPage: false,
    endCursor: null,
    count: items.length,
  };
};

// ----------------------------------------------------------------
// Aggregate projection (post-query transform)
// ----------------------------------------------------------------

/**
 * Shape returned for each product in the inventory list. The units array is
 * the raw relation; counts, status, and assetValue are derived in JS so the
 * same status helpers used by the UI can be reused here.
 */
export type PeripheralProductListItem = Awaited<
  ReturnType<typeof getPeripheralProducts>
>['items'][number] & {
  totalUnits: number;
  assignedUnits: number;
  unassignedUnits: number;
  displayStatus: ReturnType<typeof getPeripheralDisplayStatus>;
  assetValue: number;
};

/**
 * Wraps a list result and decorates every product row with the aggregates
 * the UI needs. Centralised here so all list paths stay in sync with the
 * detail query.
 */
export const decoratePeripheralProductList = <
  T extends { units: DisplayPeripheralUnit[]; price: number; quantity: number },
>(
  items: T[],
): (T & {
  totalUnits: number;
  assignedUnits: number;
  unassignedUnits: number;
  displayStatus: ReturnType<typeof getPeripheralDisplayStatus>;
  assetValue: number;
})[] => {
  return items.map((item) => {
    const units = item.units;
    const activeUnits = units.filter(
      (u) => u.lifecycleStatus === 'ACTIVE' && u.isActive,
    );
    const assignedUnits = activeUnits.filter((u) => u.peripheralSetId != null);
    return {
      ...item,
      totalUnits: units.length,
      assignedUnits: assignedUnits.length,
      unassignedUnits: activeUnits.length - assignedUnits.length,
      displayStatus: getPeripheralDisplayStatus(units),
      assetValue: item.price * item.quantity,
    };
  });
};
