import type {
  CreateVendorInput,
  DeleteVendorInput,
  UpdateVendorInput,
} from '@repo/schemas';

import * as errors from '@/server/common/errors';
import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

export async function createVendorCommand(
  { db, organizationId }: Access,
  input: CreateVendorInput,
) {
  return db
    .insertInto('Vendor')
    .values({
      name: input.name,
      shortName: input.shortName,
      contactPerson: input.contactPerson,
      contactNumber: input.contactNumber,
      email: input.email,
      address: input.address,
      organizationId,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
}

export async function updateVendorCommand(
  { db, organizationId }: Access,
  input: UpdateVendorInput,
) {
  const updated = await db
    .updateTable('Vendor')
    .set({
      name: input.name,
      shortName: input.shortName,
      contactPerson: input.contactPerson,
      contactNumber: input.contactNumber,
      email: input.email,
      address: input.address,
      updatedAt: new Date(),
    })
    .where('id', '=', input.id)
    .where('organizationId', '=', organizationId)
    .returningAll()
    .executeTakeFirst();

  if (!updated) throw errors.notFound('Vendor', { id: input.id });

  return updated;
}

export async function deleteVendorCommand(
  { db, organizationId }: Access,
  input: DeleteVendorInput,
) {
  return db.transaction().execute(async (tx) => {
    const existing = await tx
      .selectFrom('Vendor')
      .select('id')
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!existing) throw errors.notFound('Vendor', { id: input.id });

    const [
      orderRef,
      peripheralRef,
      purchaseRef,
      expenseRef,
      recurringExpenseRef,
      stockRef,
    ] = await Promise.all([
      tx
        .selectFrom('StockOrder')
        .select('id')
        .where('vendorId', '=', input.id)
        .where('organizationId', '=', organizationId)
        .limit(1)
        .executeTakeFirst(),
      tx
        .selectFrom('Peripheral')
        .select('id')
        .where('vendorId', '=', input.id)
        .where('organizationId', '=', organizationId)
        .limit(1)
        .executeTakeFirst(),
      tx
        .selectFrom('Purchase')
        .select('id')
        .where('vendorId', '=', input.id)
        .where('organizationId', '=', organizationId)
        .limit(1)
        .executeTakeFirst(),
      tx
        .selectFrom('Expense')
        .select('id')
        .where('vendorId', '=', input.id)
        .where('organizationId', '=', organizationId)
        .limit(1)
        .executeTakeFirst(),
      tx
        .selectFrom('RecurringExpense')
        .select('id')
        .where('vendorId', '=', input.id)
        .where('organizationId', '=', organizationId)
        .limit(1)
        .executeTakeFirst(),
      tx
        .selectFrom('_VendorStock')
        .innerJoin('Stock', 'Stock.id', '_VendorStock.A')
        .select('_VendorStock.B')
        .where('_VendorStock.B', '=', input.id)
        .where('Stock.organizationId', '=', organizationId)
        .limit(1)
        .executeTakeFirst(),
    ]);

    if (
      orderRef ||
      peripheralRef ||
      purchaseRef ||
      expenseRef ||
      recurringExpenseRef ||
      stockRef
    ) {
      throw errors.invalid(
        'Vendor',
        'This vendor is linked to existing orders, purchases, expenses, or inventory items and cannot be deleted.',
      );
    }

    await tx
      .deleteFrom('Vendor')
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .execute();

    return { id: input.id };
  });
}
