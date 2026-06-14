import type { DatabaseInstance } from '@/db';

export const getStockVendors = async ({
  db,
  organizationId,
  search,
}: {
  db: DatabaseInstance;
  organizationId: string;
  search?: string;
}) => {
  let query = db
    .selectFrom('Vendor')
    .select([
      'Vendor.id',
      'Vendor.name',
      'Vendor.shortName',
      'Vendor.contactPerson',
      'Vendor.contactNumber',
      'Vendor.email',
      'Vendor.address',
    ])
    .where('Vendor.organizationId', '=', organizationId)
    .orderBy('Vendor.name', 'asc');

  if (search) {
    const searchValue = search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['Vendor.name']), 'like', `%${searchValue}%`),
        eb(db.fn('lower', ['Vendor.shortName']), 'like', `%${searchValue}%`),
        eb(db.fn('lower', ['Vendor.email']), 'like', `%${searchValue}%`),
      ]),
    );
  }

  return query.execute();
};
