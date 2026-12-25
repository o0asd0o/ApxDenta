import { randomUUID } from 'node:crypto';

import type {
  CancelExpenseInput,
  CreateExpenseInput,
  PayExpenseInput,
  UpdateExpenseInput,
} from '@repo/schemas';
import { sql, type Transaction } from 'kysely';

import type { DB } from '@/db/prisma/out/types';
import * as errors from '@/server/common/errors';
import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

import { resolveOrCreateExpenseCategory } from '../_shared/expense-categories';

export const buildExpenseNumber = (date: Date = new Date()) => {
  const datePart = date.toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();

  return `EXP-${datePart}-${suffix}`;
};

const isExpenseNumberConflict = (error: Error) => {
  return (
    'code' in error &&
    error.code === '23505' &&
    'constraint' in error &&
    error.constraint === 'uniq_expense_org_expense_number'
  );
};

export async function assertVendorInOrg(
  tx: Transaction<DB>,
  organizationId: string,
  vendorId?: string | null,
) {
  if (!vendorId) return;

  const vendor = await tx
    .selectFrom('Vendor')
    .select('id')
    .where('id', '=', vendorId)
    .where('organizationId', '=', organizationId)
    .executeTakeFirst();

  if (!vendor) {
    throw errors.invalid('Vendor', 'Selected vendor was not found.');
  }
}

async function debitAccount(
  tx: Transaction<DB>,
  params: {
    organizationId: string;
    assetId: string;
    amount: string;
    paidAt: Date;
  },
) {
  const { organizationId, assetId, amount, paidAt } = params;

  const account = await tx
    .selectFrom('Asset')
    .select(['id', 'isActive'])
    .where('organizationId', '=', organizationId)
    .where('id', '=', assetId)
    .forUpdate()
    .executeTakeFirst();

  if (!account || !account.isActive) {
    throw errors.invalid('Account', 'Select an active clinic account.');
  }

  const debited = await tx
    .updateTable('Asset')
    .set({
      currentAmount: sql<string>`"currentAmount" - ${amount}::numeric`,
      updatedAt: paidAt,
    })
    .where('organizationId', '=', organizationId)
    .where('id', '=', assetId)
    .where('currentAmount', '>=', amount)
    .returning('id')
    .executeTakeFirst();

  if (!debited) {
    throw errors.invalid(
      'Payment',
      'Insufficient funds in the selected clinic account.',
    );
  }
}

export async function createExpenseCommand(
  access: Access,
  input: CreateExpenseInput,
) {
  const { db, organizationId, userId, staffId } = access;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await db.transaction().execute(async (tx) => {
        await assertVendorInOrg(tx, organizationId, input.vendorId);

        const category = await resolveOrCreateExpenseCategory(
          tx,
          organizationId,
          input.categoryName,
        );

        const now = new Date();
        const isPaid = Boolean(input.markAsPaid && input.assetId);

        if (isPaid && input.assetId) {
          await debitAccount(tx, {
            organizationId,
            assetId: input.assetId,
            amount: input.amount,
            paidAt: now,
          });
        }

        return tx
          .insertInto('Expense')
          .values({
            expenseNumber: buildExpenseNumber(),
            title: input.title,
            categoryId: category.id,
            amount: input.amount,
            isAmountEstimated: false,
            expenseDate: new Date(input.expenseDate),
            invoiceNumber: input.invoiceNumber?.trim() || null,
            note: input.note?.trim() || null,
            status: isPaid ? 'PAID' : 'UNPAID',
            paidAt: isPaid ? now : null,
            paymentReference: isPaid
              ? input.paymentReference?.trim() || null
              : null,
            vendorId: input.vendorId ?? null,
            assetId: isPaid ? (input.assetId ?? null) : null,
            attachmentId: input.attachmentId ?? null,
            userId,
            staffId,
            organizationId,
          })
          .returning('id')
          .executeTakeFirstOrThrow();
      });
    } catch (error) {
      if (
        attempt === 0 &&
        error instanceof Error &&
        isExpenseNumberConflict(error)
      ) {
        continue;
      }

      throw error;
    }
  }

  throw errors.serverError('Failed to create expense.');
}

export async function updateExpenseCommand(
  access: Access,
  input: UpdateExpenseInput,
) {
  const { db, organizationId } = access;

  return db.transaction().execute(async (tx) => {
    const existing = await tx
      .selectFrom('Expense')
      .select(['id', 'status'])
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!existing) throw errors.notFound('Expense', { id: input.id });

    if (existing.status !== 'UNPAID') {
      throw errors.invalid('Expense', 'Only unpaid expenses can be edited.');
    }

    await assertVendorInOrg(tx, organizationId, input.vendorId);

    const category = await resolveOrCreateExpenseCategory(
      tx,
      organizationId,
      input.categoryName,
    );

    return tx
      .updateTable('Expense')
      .set({
        title: input.title,
        categoryId: category.id,
        amount: input.amount,
        isAmountEstimated: false,
        expenseDate: new Date(input.expenseDate),
        invoiceNumber: input.invoiceNumber?.trim() || null,
        vendorId: input.vendorId ?? null,
        note: input.note?.trim() || null,
        attachmentId: input.attachmentId ?? null,
        updatedAt: new Date(),
      })
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .returning('id')
      .executeTakeFirstOrThrow();
  });
}

export async function payExpenseCommand(
  access: Access,
  input: PayExpenseInput,
) {
  const { db, organizationId, userId, staffId } = access;

  return db.transaction().execute(async (tx) => {
    const expense = await tx
      .selectFrom('Expense')
      .select(['id', 'status', 'amount'])
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!expense) throw errors.notFound('Expense', { id: input.id });

    if (expense.status !== 'UNPAID') {
      throw errors.invalid(
        'Expense',
        expense.status === 'PAID'
          ? 'This expense has already been paid.'
          : 'Cancelled expenses cannot be paid.',
      );
    }

    const finalAmount =
      input.amount ?? (expense.amount !== null ? String(expense.amount) : null);

    if (!finalAmount || Number(finalAmount) <= 0) {
      throw errors.invalid(
        'Amount',
        'Enter the actual expense amount before recording payment.',
      );
    }

    const paidAt = new Date();

    await debitAccount(tx, {
      organizationId,
      assetId: input.assetId,
      amount: finalAmount,
      paidAt,
    });

    return tx
      .updateTable('Expense')
      .set({
        amount: finalAmount,
        isAmountEstimated: false,
        status: 'PAID',
        paidAt,
        assetId: input.assetId,
        paymentReference: input.paymentReference?.trim() || null,
        userId,
        staffId,
        updatedAt: paidAt,
      })
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .returning('id')
      .executeTakeFirstOrThrow();
  });
}

export async function cancelExpenseCommand(
  access: Access,
  input: CancelExpenseInput,
) {
  const { db, organizationId } = access;

  return db.transaction().execute(async (tx) => {
    const expense = await tx
      .selectFrom('Expense')
      .select(['id', 'status'])
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!expense) throw errors.notFound('Expense', { id: input.id });

    if (expense.status !== 'UNPAID') {
      throw errors.invalid('Expense', 'Only unpaid expenses can be cancelled.');
    }

    return tx
      .updateTable('Expense')
      .set({
        status: 'CANCELLED',
        updatedAt: new Date(),
      })
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .returning('id')
      .executeTakeFirstOrThrow();
  });
}
