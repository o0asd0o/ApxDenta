import { parseCashPresets, storedCashPresetsInputSchema } from '@repo/schemas';
import { sql } from 'kysely';

import { paymentGatewayRegistry } from '../../../providers/registry';
import { ensureCashPaymentMethod } from '../commands/ensure-cash-payment-method.command';
import type { PaymentMethodAccess } from './get-access.query';

export type LinkedClinicAccount = {
  id: string;
  name: string;
  color: string;
  icon: string;
  isActive: boolean;
};

export type PaymentMethodImage = {
  id: string;
  url: string;
  name: string;
};

export type CashPaymentMethodItem = {
  id: string;
  kind: 'CASH';
  name: string;
  isActive: true;
  currency: string;
  cashPresets: number[];
  assetId: string | null;
  linkedAccount: LinkedClinicAccount | null;
  createdAt: Date;
  updatedAt: Date;
};

export type BankAccountPaymentMethodItem = {
  id: string;
  kind: 'BANK_ACCOUNT';
  name: string;
  isActive: boolean;
  currency: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
  assetId: string | null;
  linkedAccount: LinkedClinicAccount | null;
  imageId: string | null;
  image: PaymentMethodImage | null;
  hasBills: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export async function getAllPaymentMethodsQuery(access: PaymentMethodAccess) {
  await ensureCashPaymentMethod(access);

  const { db, organizationId, canManage } = access;

  const [rows, availableAccounts] = await Promise.all([
    db
      .selectFrom('PaymentMethod')
      .leftJoin('Asset', (join) =>
        join
          .onRef('Asset.id', '=', 'PaymentMethod.assetId')
          .on('Asset.organizationId', '=', organizationId),
      )
      .leftJoin('File', 'File.id', 'PaymentMethod.imageId')
      .where('PaymentMethod.organizationId', '=', organizationId)
      .select([
        'PaymentMethod.id',
        'PaymentMethod.kind',
        'PaymentMethod.name',
        'PaymentMethod.isActive',
        'PaymentMethod.currency',
        'PaymentMethod.assetId',
        'PaymentMethod.cashPresets',
        'PaymentMethod.bankName',
        'PaymentMethod.accountName',
        'PaymentMethod.accountNumber',
        'PaymentMethod.imageId',
        'PaymentMethod.instructions',
        'PaymentMethod.createdAt',
        'PaymentMethod.updatedAt',
        'Asset.id as linkedAssetId',
        'Asset.name as linkedAssetName',
        'Asset.color as linkedAssetColor',
        'Asset.icon as linkedAssetIcon',
        'Asset.isActive as linkedAssetIsActive',
        'File.id as fileId',
        'File.url as fileUrl',
        'File.name as fileName',
        sql<boolean>`EXISTS (
          SELECT 1 FROM "Bill" WHERE "Bill"."paymentMethodId" = "PaymentMethod"."id"
        )`.as('hasBills'),
      ])
      .orderBy('PaymentMethod.isActive', 'desc')
      .orderBy('PaymentMethod.createdAt', 'desc')
      .execute(),
    db
      .selectFrom('Asset')
      .where('organizationId', '=', organizationId)
      .where('isActive', '=', true)
      .select(['id', 'name', 'color', 'icon', 'isActive'])
      .orderBy('isDefault', 'desc')
      .orderBy('name', 'asc')
      .execute(),
  ]);

  let cash: CashPaymentMethodItem | null = null;
  const bankAccounts: BankAccountPaymentMethodItem[] = [];

  for (const row of rows) {
    const linkedAccount: LinkedClinicAccount | null = row.linkedAssetId
      ? {
          id: row.linkedAssetId,
          name: row.linkedAssetName ?? '',
          color: row.linkedAssetColor ?? 'slate',
          icon: row.linkedAssetIcon ?? 'wallet',
          isActive: Boolean(row.linkedAssetIsActive),
        }
      : null;

    if (row.kind === 'CASH') {
      const storedCashPresets = storedCashPresetsInputSchema.safeParse(
        row.cashPresets,
      );

      cash = {
        id: row.id,
        kind: 'CASH',
        name: row.name,
        isActive: true,
        currency: row.currency,
        cashPresets: parseCashPresets(
          storedCashPresets.success ? storedCashPresets.data : null,
        ),
        assetId: row.assetId,
        linkedAccount,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
      continue;
    }

    if (row.kind === 'BANK_ACCOUNT') {
      bankAccounts.push({
        id: row.id,
        kind: 'BANK_ACCOUNT',
        name: row.name,
        isActive: row.isActive,
        currency: row.currency,
        bankName: row.bankName ?? row.name,
        accountName: row.accountName ?? '',
        accountNumber: row.accountNumber ?? '',
        instructions: row.instructions ?? '',
        assetId: row.assetId,
        linkedAccount,
        imageId: row.imageId,
        image:
          row.fileId && row.fileUrl
            ? {
                id: row.fileId,
                url: row.fileUrl,
                name: row.fileName ?? 'Bank image',
              }
            : null,
        hasBills: Boolean(row.hasBills),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      });
    }
  }

  if (!cash) {
    throw new Error('Default Cash payment method could not be resolved.');
  }

  const activeBankCount = bankAccounts.filter((item) => item.isActive).length;

  const linkedCount =
    (cash.linkedAccount ? 1 : 0) +
    bankAccounts.filter((item) => item.linkedAccount !== null).length;

  return {
    cash,
    bankAccounts,
    availableAccounts,
    registeredGateways: paymentGatewayRegistry.list(),
    summary: {
      activeCount: 1 + activeBankCount,
      bankAccountCount: bankAccounts.length,
      linkedCount,
    },
    canManage,
  };
}
