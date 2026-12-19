import * as errors from '@/server/common/errors';
import type { AssetTransferInput } from '@repo/schemas';
import { sql } from 'kysely';
import type { Access } from '../queries/get-access.query';

export async function transferAsset(
  { db, organizationId, userId, staffId }: Access,
  input: AssetTransferInput,
) {
  const { id, fromAssetId, toAssetId, amount, note } = input;
  return db.transaction().execute(async (tx) => {
    // Always take both locks in the same order, including for opposite transfers.
    const accounts = await tx
      .selectFrom('Asset')
      .select(['id', 'isActive'])
      .where('organizationId', '=', organizationId)
      .where('id', 'in', [fromAssetId, toAssetId])
      .orderBy('id')
      .forUpdate()
      .execute();
    if (accounts.length !== 2)
      throw errors.invalid('Account', 'Choose two different clinic accounts.');

    // A retry after a lost response must return the original receipt, even if the balance changed.
    const receipt = await tx
      .insertInto('AssetTransfer')
      .values({ ...input, organizationId, userId, staffId })
      .onConflict((oc) => oc.column('id').doNothing())
      .returning(['id', 'createdAt'])
      .executeTakeFirst();
    if (!receipt) {
      const existing = await tx
        .selectFrom('AssetTransfer')
        .select(['id', 'createdAt'])
        .where('organizationId', '=', organizationId)
        .where('userId', '=', userId)
        .where('id', '=', id)
        .where('fromAssetId', '=', fromAssetId)
        .where('toAssetId', '=', toAssetId)
        .where('amount', '=', amount)
        .where('note', '=', note)
        .executeTakeFirst();
      if (!existing) throw errors.alreadyExists('Transfer');
      return existing;
    }
    if (accounts.some((account) => !account.isActive))
      throw errors.invalid('Account', 'Both accounts must be active.');

    const debit = await tx
      .updateTable('Asset')
      .set({
        currentAmount: sql<string>`"currentAmount" - ${amount}::numeric`,
        updatedAt: receipt.createdAt,
      })
      .where('organizationId', '=', organizationId)
      .where('id', '=', fromAssetId)
      .where('currentAmount', '>=', amount)
      .returning('id')
      .executeTakeFirst();
    if (!debit)
      throw errors.invalid(
        'Transfer',
        'Insufficient funds in the source account.',
      );
    await tx
      .updateTable('Asset')
      .set({
        currentAmount: sql<string>`"currentAmount" + ${amount}::numeric`,
        updatedAt: receipt.createdAt,
      })
      .where('organizationId', '=', organizationId)
      .where('id', '=', toAssetId)
      .returning('id')
      .executeTakeFirstOrThrow();
    return receipt;
  });
}
