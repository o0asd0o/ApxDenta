import type { DB, PeripheralCategory } from '@/db';
import { executeWithOffsetPagination } from '@/server/utils/pagination';
import {
  type PeripheralUnit as DisplayPeripheralUnit,
  type PeripheralUnitLifecycleStatus,
  getPeripheralDisplayStatus,
} from '@repo/schemas';
import { type SelectQueryBuilder, sql } from 'kysely';
import { jsonArrayFrom } from 'kysely/helpers/postgres';
import type { GetPeripheralProductsParams } from '../../get-peripheral-products';

export type PeripheralProductFilterInput = {
  search?: string;
  category?: PeripheralCategory;
  statusIn?: PeripheralUnitLifecycleStatus[];
};

export const applyPeripheralProductFilters = <O>(
  query: SelectQueryBuilder<DB, 'Peripheral', O>,
  input: PeripheralProductFilterInput,
  organizationId: string,
): SelectQueryBuilder<DB, 'Peripheral', O> => {
  let filteredQuery = query
    .where('Peripheral.organizationId', '=', organizationId)
    .where('Peripheral.isActive', '=', true);

  if (input.search) {
    const search = input.search.toLowerCase();
    filteredQuery = filteredQuery.where((eb) =>
      eb.or([
        eb(eb.fn('lower', ['Peripheral.name']), 'like', `%${search}%`),
        eb(eb.fn('lower', ['Peripheral.sku']), 'like', `%${search}%`),
        eb(
          eb.fn('lower', [sql<string>`"Peripheral"."category"::text`]),
          'like',
          `%${search}%`,
        ),
        eb(eb.fn('lower', ['Peripheral.invoiceNumber']), 'like', `%${search}%`),
      ]),
    );
  }

  if (input.category) {
    filteredQuery = filteredQuery.where(
      'Peripheral.category',
      '=',
      input.category,
    );
  }

  // statusIn filter: keep products that have at least one unit whose
  // lifecycleStatus is in the supplied list.
  if (input.statusIn && input.statusIn.length > 0) {
    const statuses = input.statusIn;
    filteredQuery = filteredQuery.where(({ exists, selectFrom }) =>
      exists(
        selectFrom('PeripheralUnit')
          .select('PeripheralUnit.id')
          .whereRef('PeripheralUnit.peripheralId', '=', 'Peripheral.id')
          .where('PeripheralUnit.lifecycleStatus', 'in', statuses),
      ),
    );
  }

  return filteredQuery;
};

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

  let query = applyPeripheralProductFilters(
    db
      .selectFrom('Peripheral')
      .selectAll()
      .select((eb) =>
        eb
          .selectFrom('File')
          .select('url')
          .whereRef('File.id', '=', 'Peripheral.fileId')
          .as('imageUrl'),
      )
      .select((eb) => {
        return jsonArrayFrom(
          eb
            .selectFrom('PeripheralUnit')
            .selectAll()
            .select((unit) =>
              unit
                .selectFrom('PeripheralSet')
                .select('name')
                .whereRef(
                  'PeripheralSet.id',
                  '=',
                  'PeripheralUnit.peripheralSetId',
                )
                .where('PeripheralSet.organizationId', '=', organizationId)
                .as('setName'),
            )
            .whereRef('PeripheralUnit.peripheralId', '=', 'Peripheral.id')
            .orderBy('PeripheralUnit.createdAt', 'asc'),
        ).as('units');
      }),
    input as PeripheralProductFilterInput,
    organizationId as string,
  );

  if (input.orderBy?.field === 'assetValue') {
    query = query.orderBy(
      sql`"Peripheral"."price" * "Peripheral"."quantity"`,
      input.orderBy.direction,
    );
  } else if (input.orderBy?.field === 'assignTo') {
    query = query.orderBy(
      (eb) =>
        eb
          .selectFrom('PeripheralUnit')
          .innerJoin(
            'PeripheralSet',
            'PeripheralSet.id',
            'PeripheralUnit.peripheralSetId',
          )
          .whereRef('PeripheralUnit.peripheralId', '=', 'Peripheral.id')
          .where('PeripheralSet.organizationId', '=', organizationId)
          .where('PeripheralUnit.isActive', '=', true)
          .where('PeripheralUnit.lifecycleStatus', '=', 'ACTIVE')
          .select('PeripheralSet.name')
          .orderBy('PeripheralSet.name')
          .limit(1),
      input.orderBy.direction,
    );
  } else if (input.orderBy?.field === 'status') {
    // Match getPeripheralDisplayStatus across the whole inventory before paging.
    query = query.orderBy(
      (eb) =>
        eb
          .selectFrom('PeripheralUnit')
          .whereRef('PeripheralUnit.peripheralId', '=', 'Peripheral.id')
          .where('PeripheralUnit.isActive', '=', true)
          .where('PeripheralUnit.lifecycleStatus', '=', 'ACTIVE')
          .select(
            sql<number>`case when count(*)=0 then 0 when count("peripheralSetId")=0 then 1 else 2 end`.as(
              'statusRank',
            ),
          ),
      input.orderBy.direction,
    );
  } else if (input.orderBy) {
    query = query.orderBy(input.orderBy.field, input.orderBy.direction);
  } else {
    query = query.orderBy('Peripheral.createdAt', 'desc');
  }

  query = query.orderBy('Peripheral.id');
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
