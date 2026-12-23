import { randomUUID } from 'node:crypto';

import type {
  CancelPurchaseInput,
  CreatePurchaseInput,
  PayPurchaseInput,
  UpdatePurchaseInput,
} from '@repo/schemas';
import { sql, type Transaction } from 'kysely';

import type { DB } from '@/db/prisma/out/types';
import * as errors from '@/server/common/errors';
import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

const buildPurchaseNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();

  return `PUR-${date}-${suffix}`;
};

const isPurchaseNumberConflict = (error: Error) => {
  return (
    'code' in error &&
    error.code === '23505' &&
    'constraint' in error &&
    error.constraint === 'uniq_purchase_org_purchase_number'
  );
};

async function assertVendorInOrg(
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

export async function createPurchaseCommand(
  access: Access,
  input: CreatePurchaseInput,
) {
  const { db, organizationId, userId, staffId } = access;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await db.transaction().execute(async (tx) => {
        await assertVendorInOrg(tx, organizationId, input.vendorId);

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
          .insertInto('Purchase')
          .values({
            purchaseNumber: buildPurchaseNumber(),
            title: input.title,
            category: input.category,
            amount: input.amount,
            purchaseDate: new Date(input.purchaseDate),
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
        isPurchaseNumberConflict(error)
      ) {
        continue;
      }

      throw error;
    }
  }

  throw errors.serverError('Failed to create purchase.');
}

export async function updatePurchaseCommand(
  access: Access,
  input: UpdatePurchaseInput,
) {
  const { db, organizationId } = access;

  return db.transaction().execute(async (tx) => {
    const existing = await tx
      .selectFrom('Purchase')
      .select(['id', 'status'])
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!existing) throw errors.notFound('Purchase', { id: input.id });

    if (existing.status !== 'UNPAID') {
      throw errors.invalid('Purchase', 'Only unpaid purchases can be edited.');
    }

    await assertVendorInOrg(tx, organizationId, input.vendorId);

    return tx
      .updateTable('Purchase')
      .set({
        title: input.title,
        category: input.category,
        amount: input.amount,
        purchaseDate: new Date(input.purchaseDate),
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

export async function payPurchaseCommand(
  access: Access,
  input: PayPurchaseInput,
) {
  const { db, organizationId, userId, staffId } = access;

  return db.transaction().execute(async (tx) => {
    const purchase = await tx
      .selectFrom('Purchase')
      .select(['id', 'status', 'amount'])
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!purchase) throw errors.notFound('Purchase', { id: input.id });

    if (purchase.status !== 'UNPAID') {
      throw errors.invalid(
        'Purchase',
        purchase.status === 'PAID'
          ? 'This purchase has already been paid.'
          : 'Cancelled purchases cannot be paid.',
      );
    }

    const paidAt = new Date();

    await debitAccount(tx, {
      organizationId,
      assetId: input.assetId,
      amount: String(purchase.amount),
      paidAt,
    });

    return tx
      .updateTable('Purchase')
      .set({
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

export async function cancelPurchaseCommand(
  access: Access,
  input: CancelPurchaseInput,
) {
  const { db, organizationId } = access;

  return db.transaction().execute(async (tx) => {
    const purchase = await tx
      .selectFrom('Purchase')
      .select(['id', 'status'])
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!purchase) throw errors.notFound('Purchase', { id: input.id });

    if (purchase.status !== 'UNPAID') {
      throw errors.invalid(
        'Purchase',
        'Only unpaid purchases can be cancelled.',
      );
    }

    return tx
      .updateTable('Purchase')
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
