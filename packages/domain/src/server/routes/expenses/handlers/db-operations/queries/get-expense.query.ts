import { sql } from 'kysely';
import { jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';

export async function getExpenseById(
  db: DatabaseInstance,
  params: { id: string; organizationId: string },
) {
  const { id, organizationId } = params;

  return db
    .selectFrom('Expense')
    .innerJoin('ExpenseCategory', 'ExpenseCategory.id', 'Expense.categoryId')
    .leftJoin('user as u', 'u.id', 'Expense.userId')
    .leftJoin('Staff as s', (join) =>
      join
        .onRef('s.id', '=', 'Expense.staffId')
        .on('s.organizationId', '=', organizationId),
    )
    .selectAll('Expense')
    .select([
      'ExpenseCategory.name as categoryName',
      'ExpenseCategory.color as categoryColor',
    ])
    .select(
      sql<
        string | null
      >`coalesce(u.name, nullif(concat_ws(' ', s."firstName", s."lastName"), ''))`.as(
        'actorName',
      ),
    )
    .where('Expense.id', '=', id)
    .where('Expense.organizationId', '=', organizationId)
    .select((eb) =>
      jsonObjectFrom(
        eb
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
          .whereRef('Vendor.id', '=', 'Expense.vendorId')
          .where('Vendor.organizationId', '=', organizationId),
      ).as('vendor'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Asset')
          .select([
            'Asset.id',
            'Asset.name',
            'Asset.color',
            'Asset.icon',
            'Asset.isActive',
          ])
          .whereRef('Asset.id', '=', 'Expense.assetId')
          .where('Asset.organizationId', '=', organizationId),
      ).as('account'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.id', 'File.url', 'File.name', 'File.type'])
          .whereRef('File.id', '=', 'Expense.attachmentId'),
      ).as('attachment'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('RecurringExpense')
          .select([
            'RecurringExpense.id',
            'RecurringExpense.frequency',
            'RecurringExpense.interval',
            'RecurringExpense.status',
          ])
          .whereRef('RecurringExpense.id', '=', 'Expense.recurringExpenseId')
          .where('RecurringExpense.organizationId', '=', organizationId),
      ).as('recurringExpense'),
    )
    .executeTakeFirst();
}
