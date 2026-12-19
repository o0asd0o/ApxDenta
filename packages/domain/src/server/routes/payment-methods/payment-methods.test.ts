import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import paymentMethods from './index';

const databaseUrl =
  process.env.PAYMENT_METHODS_TEST_DATABASE_URL ??
  process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)('payment methods on migrated PostgreSQL', () => {
  const db = createDb({ databaseUrl: databaseUrl ?? '' });
  const ownerUserId = crypto.randomUUID();
  const staffUserId = crypto.randomUUID();
  const doctorUserId = crypto.randomUUID();
  const org = crypto.randomUUID();
  const otherOrg = crypto.randomUUID();
  const now = new Date();

  const caller = (userId: string, organizationId: string | null) =>
    paymentMethods.createCaller({
      db,
      session: { user: { id: userId } } as TrpcContextSession['session'],
      organizationId,
    });

  const ownerApi = caller(ownerUserId, org);
  const staffApi = caller(staffUserId, org);
  const doctorApi = caller(doctorUserId, org);
  const otherOrgApi = caller(ownerUserId, otherOrg);

  let activeAssetId = '';
  let inactiveAssetId = '';
  let otherOrgAssetId = '';
  let uploadedFileId = '';

  beforeAll(async () => {
    await db
      .insertInto('user')
      .values([
        {
          id: ownerUserId,
          name: 'Owner User',
          email: `${ownerUserId}@example.invalid`,
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: staffUserId,
          name: 'General Staff',
          email: `${staffUserId}@example.invalid`,
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: doctorUserId,
          name: 'Doctor User',
          email: `${doctorUserId}@example.invalid`,
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        },
      ])
      .execute();

    await db
      .insertInto('organization')
      .values(
        [org, otherOrg].map((id) => ({
          id,
          name: id,
          slug: id,
          createdAt: now,
          slogan: '',
        })),
      )
      .execute();

    await db
      .insertInto('member')
      .values([
        {
          id: crypto.randomUUID(),
          organizationId: org,
          userId: ownerUserId,
          role: 'owner',
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          organizationId: otherOrg,
          userId: ownerUserId,
          role: 'owner',
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          organizationId: org,
          userId: staffUserId,
          role: 'genStaff',
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          organizationId: org,
          userId: doctorUserId,
          role: 'doctor',
          createdAt: now,
        },
      ])
      .execute();

    const [activeAsset, inactiveAsset, otherAsset] = await Promise.all([
      db
        .insertInto('Asset')
        .values({
          name: 'Petty Cash Drawer',
          color: 'mint',
          icon: 'cash',
          currentAmount: '1000.00',
          openingAmount: '1000.00',
          isActive: true,
          isDefault: true,
          organizationId: org,
          userId: ownerUserId,
        })
        .returning('id')
        .executeTakeFirstOrThrow(),
      db
        .insertInto('Asset')
        .values({
          name: 'Old Savings',
          color: 'gray',
          icon: 'bank',
          currentAmount: '0.00',
          openingAmount: '0.00',
          isActive: false,
          isDefault: false,
          organizationId: org,
          userId: ownerUserId,
        })
        .returning('id')
        .executeTakeFirstOrThrow(),
      db
        .insertInto('Asset')
        .values({
          name: 'Other Org Account',
          color: 'blue',
          icon: 'wallet',
          currentAmount: '0.00',
          openingAmount: '0.00',
          isActive: true,
          isDefault: true,
          organizationId: otherOrg,
          userId: ownerUserId,
        })
        .returning('id')
        .executeTakeFirstOrThrow(),
    ]);

    activeAssetId = activeAsset.id;
    inactiveAssetId = inactiveAsset.id;
    otherOrgAssetId = otherAsset.id;

    const file = await db
      .insertInto('File')
      .values({
        url: 'https://example.invalid/bdo-logo.png',
        name: 'bdo-logo.png',
        type: 'image/png',
        size: 1200,
      })
      .returning('id')
      .executeTakeFirstOrThrow();
    uploadedFileId = file.id;
  });

  afterAll(async () => {
    await db
      .deleteFrom('PaymentMethod')
      .where('organizationId', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('Asset')
      .where('organizationId', 'in', [org, otherOrg])
      .execute();
    await db.deleteFrom('File').where('id', '=', uploadedFileId).execute();
    await db
      .deleteFrom('member')
      .where('organizationId', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('organization')
      .where('id', 'in', [org, otherOrg])
      .execute();
    await db
      .deleteFrom('user')
      .where('id', 'in', [ownerUserId, staffUserId, doctorUserId])
      .execute();
    await db.destroy();
  });

  it('auto-provisions exactly one Cash method per organization even under concurrent requests', async () => {
    const [first, second] = await Promise.all([
      ownerApi.getAllPaymentMethods({}),
      ownerApi.getAllPaymentMethods({}),
    ]);

    expect(first.data.cash.id).toBe(second.data.cash.id);
    expect(first.data.cash).toMatchObject({
      kind: 'CASH',
      name: 'Cash',
      isActive: true,
      currency: 'PHP',
      cashPresets: [500, 1000, 2000, 5000],
      assetId: null,
      linkedAccount: null,
    });
    expect(first.data.canManage).toBe(true);
    expect(first.data.summary).toEqual({
      activeCount: 1,
      bankAccountCount: 0,
      linkedCount: 0,
    });
  });

  it('prevents disabling or deleting Cash', async () => {
    const { cash } = (await ownerApi.getAllPaymentMethods({})).data;

    await expect(
      ownerApi.setPaymentMethodActive({ id: cash.id, isActive: false }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });

    await expect(
      ownerApi.deletePaymentMethod({ id: cash.id }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('updates Cash presets and Clinic Account link, and preserves link when account is deactivated', async () => {
    await ownerApi.updateCashPaymentMethod({
      assetId: activeAssetId,
      cashPresets: [2000, 100, 500],
    });

    const afterUpdate = (await ownerApi.getAllPaymentMethods({})).data;
    expect(afterUpdate.cash.cashPresets).toEqual([100, 500, 2000]);
    expect(afterUpdate.cash.linkedAccount).toMatchObject({
      id: activeAssetId,
      name: 'Petty Cash Drawer',
      isActive: true,
    });

    // Rejects linking an inactive or cross-organization account
    await expect(
      ownerApi.updateCashPaymentMethod({
        assetId: inactiveAssetId,
        cashPresets: [500],
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });

    await expect(
      ownerApi.updateCashPaymentMethod({
        assetId: otherOrgAssetId,
        cashPresets: [500],
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });

    // Simulate Clinic Account deactivation on /accounts
    await db
      .updateTable('Asset')
      .set({ isActive: false })
      .where('id', '=', activeAssetId)
      .execute();

    const afterDeactivate = (await ownerApi.getAllPaymentMethods({})).data;
    expect(afterDeactivate.cash.linkedAccount).toMatchObject({
      id: activeAssetId,
      isActive: false,
    });

    // Restore active state for subsequent tests
    await db
      .updateTable('Asset')
      .set({ isActive: true })
      .where('id', '=', activeAssetId)
      .execute();
  });

  it('supports full bank account lifecycle and enforces tenant isolation', async () => {
    const created = (
      await ownerApi.createBankAccount({
        bankName: 'BDO Unibank',
        accountName: 'ApxDenta Clinic Inc.',
        accountNumber: '0012-3456-7890',
        instructions: 'Present transfer receipt at the front desk.',
        assetId: activeAssetId,
        imageId: uploadedFileId,
      })
    ).data;

    const listed = (await ownerApi.getAllPaymentMethods({})).data;
    expect(listed.bankAccounts).toHaveLength(1);
    expect(listed.bankAccounts[0]).toMatchObject({
      id: created.id,
      bankName: 'BDO Unibank',
      accountName: 'ApxDenta Clinic Inc.',
      accountNumber: '0012-3456-7890',
      isActive: true,
      image: {
        id: uploadedFileId,
        url: 'https://example.invalid/bdo-logo.png',
      },
      linkedAccount: { id: activeAssetId, isActive: true },
      hasBills: false,
    });

    // Other org cannot see or modify this bank account
    const otherListed = (await otherOrgApi.getAllPaymentMethods({})).data;
    expect(otherListed.bankAccounts).toHaveLength(0);
    await expect(
      otherOrgApi.setPaymentMethodActive({
        id: created.id,
        isActive: false,
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });

    // Disable, update, re-enable, then delete
    await ownerApi.setPaymentMethodActive({ id: created.id, isActive: false });
    const disabled = (await ownerApi.getAllPaymentMethods({})).data;
    expect(disabled.bankAccounts[0]?.isActive).toBe(false);
    expect(disabled.summary.activeCount).toBe(1);

    await ownerApi.updateBankAccount({
      id: created.id,
      bankName: 'BPI',
      accountName: 'ApxDenta Dental Corp',
      accountNumber: '1234-5678-90',
      instructions: '',
      assetId: null,
      imageId: null,
    });

    await ownerApi.deletePaymentMethod({ id: created.id });
    const afterDelete = (await ownerApi.getAllPaymentMethods({})).data;
    expect(afterDelete.bankAccounts).toHaveLength(0);
  });

  it('allows genStaff read-only access and blocks roles without finance access', async () => {
    const staffView = (await staffApi.getAllPaymentMethods({})).data;
    expect(staffView.canManage).toBe(false);
    expect(staffView.cash.kind).toBe('CASH');

    await expect(
      staffApi.createBankAccount({
        bankName: 'Metrobank',
        accountName: 'Clinic',
        accountNumber: '999-888',
        instructions: '',
        assetId: null,
        imageId: null,
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });

    await expect(
      staffApi.updateCashPaymentMethod({
        assetId: null,
        cashPresets: [500],
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });

    await expect(doctorApi.getAllPaymentMethods({})).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });
});
