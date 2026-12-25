import type { ExpenseListFilters } from '@repo/schemas';
import { sql } from 'kysely';
import { jsonObjectFrom } from 'kysely/helpers/postgres';

import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

export async function getExpenses(
  { db, organizationId }: Access,
  input: ExpenseListFilters,
) {
  let query = db
    .selectFrom('Expense')
    .innerJoin('ExpenseCategory', 'ExpenseCategory.id', 'Expense.categoryId')
    .selectAll('Expense')
    .select([
      'ExpenseCategory.name as categoryName',
      'ExpenseCategory.color as categoryColor',
    ])
    .where('Expense.organizationId', '=', organizationId)
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Vendor')
          .select([
            'Vendor.id',
            'Vendor.name',
            'Vendor.shortName',
            'Vendor.email',
          ])
          .whereRef('Vendor.id', '=', 'Expense.vendorId')
          .where('Vendor.organizationId', '=', organizationId),
      ).as('vendor'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Asset')
          .select(['Asset.id', 'Asset.name', 'Asset.color', 'Asset.icon'])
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
    );

  if (input.search) {
    const search = input.search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['Expense.expenseNumber']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Expense.title']), 'like', `%${search}%`),
        eb(db.fn('lower', ['Expense.invoiceNumber']), 'like', `%${search}%`),
        eb(db.fn('lower', ['ExpenseCategory.name']), 'like', `%${search}%`),
        eb.exists(
          eb
            .selectFrom('Vendor')
            .select('Vendor.id')
            .whereRef('Vendor.id', '=', 'Expense.vendorId')
            .where('Vendor.organizationId', '=', organizationId)
            .where(db.fn('lower', ['Vendor.name']), 'like', `%${search}%`),
        ),
      ]),
    );
  }

  if (input.categoryIdIn?.length) {
    query = query.where('Expense.categoryId', 'in', input.categoryIdIn);
  }

  if (input.statusIn?.length) {
    query = query.where('Expense.status', 'in', input.statusIn);
  }

  if (input.vendorId) {
    query = query.where('Expense.vendorId', '=', input.vendorId);
  }

  if (input.orderBy?.field === 'amount') {
    query = query.orderBy(sql`"Expense"."amount"`, input.orderBy.direction);
  } else if (input.orderBy?.field === 'category') {
    query = query.orderBy('ExpenseCategory.name', input.orderBy.direction);
  } else if (input.orderBy) {
    query = query.orderBy(
      `Expense.${input.orderBy.field}`,
      input.orderBy.direction,
    );
  } else {
    query = query
      .orderBy('Expense.expenseDate', 'desc')
      .orderBy('Expense.createdAt', 'desc');
  }

  query = query.orderBy('Expense.id', 'desc');

  return executeWithOffsetPagination(query, {
    page: input.page,
    perPage: input.perPage,
  });
}
