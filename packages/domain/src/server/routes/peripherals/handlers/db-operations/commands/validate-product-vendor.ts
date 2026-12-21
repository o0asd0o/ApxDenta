import type { DatabaseInstance } from '@/db';
import { notFound } from '@/server/common/errors';

export async function validateProductVendor(
  db: DatabaseInstance,
  vendorId: string,
  organizationId: string,
) {
  const vendor = await db
    .selectFrom('Vendor')
    .select('id')
    .where('id', '=', vendorId)
    .where('organizationId', '=', organizationId)
    .executeTakeFirst();

  if (!vendor) throw notFound('Vendor', { id: vendorId });
}
