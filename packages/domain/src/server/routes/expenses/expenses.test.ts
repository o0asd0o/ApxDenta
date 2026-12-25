import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import assets from '@/server/routes/assets';
import dashboard from '@/server/routes/dashboard';
import purchases from '@/server/routes/purchases';
import type { TrpcContextSession } from '@/server/types';

import expenses from './index';

const databaseUrl = process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)(
  'expenses, equipment settlement, and cash-basis dashboard on migrated PostgreSQL',
  () => {
    const db = createDb({ databaseUrl: databaseUrl ?? '' });
    const userId = crypto.randomUUID();
    const org = crypto.randomUUID();
    const now = new Date();
    const session = { user: { id: userId } } as TrpcContextSession['session'];
    const ctx = { db, session, organizationId: org };

    const assetsApi = assets.createCaller(ctx);
    const expensesApi = expenses.createCaller(ctx);
    const purchasesApi = purchases.createCaller(ctx);
    const dashboardApi = dashboard.createCaller(ctx);

    beforeAll(async () => {
      await db
        .insertInto('user')
        .values({
          id: userId,
          name: 'Finance Owner',
          email: `${userId}@example.invalid`,
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        })
        .execute();
      await db
        .insertInto('organization')
        .values({
          id: org,
          name: 'Clinic Org',
          slug: org,
          createdAt: now,
          slogan: '',
        })
        .execute();
      await db
        .insertInto('member')
        .values({
          id: crypto.randomUUID(),
          organizationId: org,
          userId,
          role: 'owner',
          createdAt: now,
        })
        .execute();
    });

    afterAll(async () => {
      await db
        .deleteFrom('Expense')
        .where('organizationId', '=', org)
        .execute();
      await db
        .deleteFrom('RecurringExpense')
        .where('organizationId', '=', org)
        .execute();
      await db
        .deleteFrom('ExpenseCategory')
        .where('organizationId', '=', org)
        .execute();
      await db
        .deleteFrom('Purchase')
        .where('organizationId', '=', org)
        .execute();
      await db
        .deleteFrom('Peripheral')
        .where('organizationId', '=', org)
        .execute();
      await db.deleteFrom('Vendor').where('organizationId', '=', org).execute();
      await db.deleteFrom('Asset').where('organizationId', '=', org).execute();
      await db.deleteFrom('member').where('userId', '=', userId).execute();
      await db.deleteFrom('organization').where('id', '=', org).execute();
      await db.deleteFrom('user').where('id', '=', userId).execute();
      await db.destroy();
    });

    it('settles operating expenses and equipment against clinic accounts and reports cash-basis totals on dashboard', async () => {
      const account = (
        await assetsApi.createAsset({
          name: 'Operating Cash',
          description: '',
          icon: 'cash',
          color: 'mint',
          openingAmount: '200000.00',
        })
      ).data;

      const vendor = (
        await purchasesApi.createVendor({
          name: 'Dental Equip Co',
          shortName: 'DEC',
          contactPerson: 'Mina Cruz',
          contactNumber: '+63 917 000 0000',
          email: 'sales@dentalequip.invalid',
          address: 'Makati City',
        })
      ).data;

      const unpaidRent = (
        await expensesApi.createExpense({
          title: 'January Rent',
          categoryName: 'Rent & Lease',
          amount: '50000.00',
          expenseDate: now.toISOString(),
          markAsPaid: false,
        })
      ).data;

      const equipment = await db
        .insertInto('Peripheral')
        .values({
          name: 'Ultrasonic Scaler',
          sku: `EQ-${crypto.randomUUID().slice(0, 8)}`,
          barcode: '123456789',
          category: 'MAIN_EQUIPMENT',
          weight: 2.5,
          purchaseDate: now,
          invoiceNumber: 'INV-EQ-01',
          price: 15000,
          quantity: 2,
          vendorId: vendor.id,
          organizationId: org,
          isActive: true,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      const from = new Date(now.getTime() - 86_400_000);
      const until = new Date(now.getTime() + 86_400_000);

      const beforePayment = (
        await dashboardApi.getOverview({ from, until, timeZone: 'UTC' })
      ).data;

      expect(beforePayment.finance?.expenses.totalExpense).toBe(0);

      await expensesApi.payExpense({
        id: unpaidRent.id,
        assetId: account.id,
        paymentReference: 'RENT-01',
      });

      await purchasesApi.payEquipmentPurchase({
        id: equipment.id,
        assetId: account.id,
        paymentReference: 'EQ-PAY-01',
      });

      await expect(
        purchasesApi.payEquipmentPurchase({
          id: equipment.id,
          assetId: account.id,
        }),
      ).rejects.toMatchObject({ code: 'BAD_REQUEST' });

      const accountDetail = (await assetsApi.getAsset({ id: account.id })).data;
      expect(accountDetail.account.currentAmount).toBe('120000.00');
      expect(accountDetail.activity.map((item) => item.targetType)).toEqual(
        expect.arrayContaining(['expense', 'equipment']),
      );

      const afterPayment = (
        await dashboardApi.getOverview({ from, until, timeZone: 'UTC' })
      ).data;

      expect(afterPayment.finance?.expenses.totalExpense).toBe(80000);
      expect(afterPayment.finance?.expenses.breakdown).toEqual([
        {
          category: 'RENT',
          label: 'Rent & Lease',
          color: '#0ea5e9',
          amount: 50000,
          percentage: 62.5,
        },
        {
          category: 'EQUIPMENT',
          label: 'Equipment',
          color: '#f59e0b',
          amount: 30000,
          percentage: 37.5,
        },
      ]);
    });
  },
);
