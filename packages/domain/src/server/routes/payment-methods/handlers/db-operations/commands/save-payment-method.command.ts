import {
  type BankAccountDetailsInput,
  PAYMENT_METHOD_CURRENCY,
  type UpdateCashPaymentMethodInput,
  normalizeCashPresets,
} from '@repo/schemas';

import * as errors from '@/server/common/errors';

import type { PaymentMethodAccess } from '../queries/get-access.query';
import { ensureCashPaymentMethod } from './ensure-cash-payment-method.command';

async function validateLinkedAccount(
  access: PaymentMethodAccess,
  assetId: string | null,
  existingAssetId?: string | null,
) {
  if (!assetId) return;

  const account = await access.db
    .selectFrom('Asset')
    .where('id', '=', assetId)
    .where('organizationId', '=', access.organizationId)
    .select(['id', 'isActive'])
    .executeTakeFirst();

  if (!account) {
    throw errors.invalid(
      'Clinic Account',
      'Selected clinic account was not found.',
    );
  }

  const isKeepingExistingLink =
    existingAssetId !== undefined && existingAssetId === assetId;

  if (!account.isActive && !isKeepingExistingLink) {
    throw errors.invalid(
      'Clinic Account',
      'Choose an active clinic account to link.',
    );
  }
}

async function validateImageFile(
  access: PaymentMethodAccess,
  imageId: string | null,
) {
  if (!imageId) return;

  const file = await access.db
    .selectFrom('File')
    .where('id', '=', imageId)
    .select('id')
    .executeTakeFirst();

  if (!file) {
    throw errors.invalid('Image', 'Uploaded image was not found.');
  }
}

export async function updateCashPaymentMethodCommand(
  access: PaymentMethodAccess,
  input: UpdateCashPaymentMethodInput,
) {
  await ensureCashPaymentMethod(access);

  const existing = await access.db
    .selectFrom('PaymentMethod')
    .where('organizationId', '=', access.organizationId)
    .where('kind', '=', 'CASH')
    .select(['id', 'assetId'])
    .executeTakeFirst();

  if (!existing) {
    throw errors.notFound('Payment method');
  }

  await validateLinkedAccount(access, input.assetId, existing.assetId);

  const normalizedPresets = normalizeCashPresets(input.cashPresets);

  const updated = await access.db
    .updateTable('PaymentMethod')
    .set({
      assetId: input.assetId,
      cashPresets: JSON.stringify(normalizedPresets),
      updatedAt: new Date(),
    })
    .where('id', '=', existing.id)
    .where('organizationId', '=', access.organizationId)
    .returning(['id', 'assetId', 'cashPresets', 'updatedAt'])
    .executeTakeFirst();

  if (!updated) {
    throw errors.notFound('Payment method');
  }

  return updated;
}

export async function createBankAccountCommand(
  access: PaymentMethodAccess,
  input: BankAccountDetailsInput,
) {
  await Promise.all([
    validateLinkedAccount(access, input.assetId),
    validateImageFile(access, input.imageId),
  ]);

  const created = await access.db
    .insertInto('PaymentMethod')
    .values({
      organizationId: access.organizationId,
      kind: 'BANK_ACCOUNT',
      name: input.bankName,
      isActive: true,
      currency: PAYMENT_METHOD_CURRENCY,
      bankName: input.bankName,
      accountName: input.accountName,
      accountNumber: input.accountNumber,
      instructions: input.instructions || null,
      assetId: input.assetId,
      imageId: input.imageId,
      userId: access.userId,
      staffId: access.staffId,
    })
    .returning(['id', 'name', 'isActive', 'createdAt'])
    .executeTakeFirstOrThrow();

  return created;
}

export async function updateBankAccountCommand(
  access: PaymentMethodAccess,
  input: BankAccountDetailsInput & { id: string },
) {
  const existing = await access.db
    .selectFrom('PaymentMethod')
    .where('id', '=', input.id)
    .where('organizationId', '=', access.organizationId)
    .select(['id', 'kind', 'assetId'])
    .executeTakeFirst();

  if (!existing) {
    throw errors.notFound('Payment method');
  }

  if (existing.kind !== 'BANK_ACCOUNT') {
    throw errors.badRequest(
      'invalidPaymentMethodKind',
      'Only bank account payment methods can be edited here.',
    );
  }

  await Promise.all([
    validateLinkedAccount(access, input.assetId, existing.assetId),
    validateImageFile(access, input.imageId),
  ]);

  const updated = await access.db
    .updateTable('PaymentMethod')
    .set({
      name: input.bankName,
      bankName: input.bankName,
      accountName: input.accountName,
      accountNumber: input.accountNumber,
      instructions: input.instructions || null,
      assetId: input.assetId,
      imageId: input.imageId,
      updatedAt: new Date(),
    })
    .where('id', '=', existing.id)
    .where('organizationId', '=', access.organizationId)
    .returning(['id', 'name', 'isActive', 'updatedAt'])
    .executeTakeFirst();

  if (!updated) {
    throw errors.notFound('Payment method');
  }

  return updated;
}

export async function setPaymentMethodActiveCommand(
  access: PaymentMethodAccess,
  input: { id: string; isActive: boolean },
) {
  const existing = await access.db
    .selectFrom('PaymentMethod')
    .where('id', '=', input.id)
    .where('organizationId', '=', access.organizationId)
    .select(['id', 'kind', 'isActive'])
    .executeTakeFirst();

  if (!existing) {
    throw errors.notFound('Payment method');
  }

  if (existing.kind === 'CASH' && !input.isActive) {
    throw errors.badRequest('cashAlwaysActive', 'Cash cannot be disabled.');
  }

  const updated = await access.db
    .updateTable('PaymentMethod')
    .set({
      isActive: input.isActive,
      updatedAt: new Date(),
    })
    .where('id', '=', existing.id)
    .where('organizationId', '=', access.organizationId)
    .returning(['id', 'isActive', 'updatedAt'])
    .executeTakeFirst();

  if (!updated) {
    throw errors.notFound('Payment method');
  }

  return updated;
}
