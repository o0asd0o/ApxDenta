import type { VendorListFilters } from '@repo/schemas';
import { sql } from 'kysely';

import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

export async function getPurchaseVendors(
  { db, organizationId }: Access,
  input: VendorListFilters,
) {
  let query = db
    .selectFrom('Vendor')
    .where('Vendor.organizationId', '=', organizationId)
    .select([
      'Vendor.id',
      'Vendor.name',
      'Vendor.shortName',
      'Vendor.contactPerson',
      'Vendor.contactNumber',
      'Vendor.email',
      'Vendor.address',
      'Vendor.createdAt',
    ])
    .select((eb) =>
      eb
        .selectFrom('Purchase')
        .select(sql<number>`count(*)::int`.as('count'))
        .whereRef('Purchase.vendorId', '=', 'Vendor.id')
        .where('Purchase.organizationId', '=', organizationId)
        .where('Purchase.status', '!=', 'CANCELLED')
        .as('purchaseCount'),
    )
    .select((eb) =>
      eb
        .selectFrom('StockOrder')
        .select(sql<number>`count(*)::int`.as('count'))
        .whereRef('StockOrder.vendorId', '=', 'Vendor.id')
        .where('StockOrder.organizationId', '=', organizationId)
        .where('StockOrder.status', '!=', 'CANCELLED')
        .as('stockOrderCount'),
    )
    .select((eb) =>
      eb
        .selectFrom('Peripheral')
        .select(sql<number>`count(*)::int`.as('count'))
        .whereRef('Peripheral.vendorId', '=', 'Vendor.id')
        .where('Peripheral.organizationId', '=', organizationId)
        .where('Peripheral.isActive', '=', true)
        .as('equipmentCount'),
    )
    .select((eb) =>
      eb
        .selectFrom('Expense')
        .select(sql<number>`count(*)::int`.as('count'))
        .whereRef('Expense.vendorId', '=', 'Vendor.id')
        .where('Expense.organizationId', '=', organizationId)
        .where('Expense.status', '!=', 'CANCELLED')
        .as('expenseCount'),
    )
    .select((eb) =>
      eb
        .selectFrom('Purchase')
        .select(sql<string>`coalesce(sum("Purchase".amount), 0)`.as('spend'))
        .whereRef('Purchase.vendorId', '=', 'Vendor.id')
        .where('Purchase.organizationId', '=', organizationId)
        .where('Purchase.status', '!=', 'CANCELLED')
        .as('purchaseSpend'),
    )
    .select((eb) =>
      eb
        .selectFrom('Expense')
        .select(sql<string>`coalesce(sum("Expense".amount), 0)`.as('spend'))
        .whereRef('Expense.vendorId', '=', 'Vendor.id')
        .where('Expense.organizationId', '=', organizationId)
        .where('Expense.status', '!=', 'CANCELLED')
        .as('expenseSpend'),
    )
    .select((eb) =>
      eb
        .selectFrom('StockOrder')
        .innerJoin('StockOrderItem', 'StockOrderItem.orderId', 'StockOrder.id')
        .select(
          sql<string>`coalesce(sum(round("StockOrderItem"."unitCost"::numeric, 2) * "StockOrderItem".quantity), 0)`.as(
            'spend',
          ),
        )
        .whereRef('StockOrder.vendorId', '=', 'Vendor.id')
        .where('StockOrder.organizationId', '=', organizationId)
        .where('StockOrder.status', '!=', 'CANCELLED')
        .as('stockOrderSpend'),
    )
    .select((eb) =>
      eb
        .selectFrom('Peripheral')
        .select(
          sql<string>`coalesce(sum(round("Peripheral".price::numeric, 2) * "Peripheral".quantity), 0)`.as(
            'spend',
          ),
        )
        .whereRef('Peripheral.vendorId', '=', 'Vendor.id')
        .where('Peripheral.organizationId', '=', organizationId)
        .where('Peripheral.isActive', '=', true)
        .as('equipmentSpend'),
    );

  if (input.search) {
    const search = input.search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['Vendor.name']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Vendor.shortName']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Vendor.contactPerson']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Vendor.email']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Vendor.contactNumber']), 'like', `%${search}%`),
      ]),
    );
  }

  if (input.orderBy) {
    query = query.orderBy(
      `Vendor.${input.orderBy.field}`,
      input.orderBy.direction,
    );
  } else {
    query = query.orderBy('Vendor.name', 'asc');
  }

  query = query.orderBy('Vendor.id', 'asc');

  return executeWithOffsetPagination(query, {
    page: input.page,
    perPage: input.perPage,
  });
}
