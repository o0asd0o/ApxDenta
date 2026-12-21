import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';

import assets from './index';

const databaseUrl = process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)('clinic accounts on migrated PostgreSQL', () => {
  const db = createDb({ databaseUrl: databaseUrl ?? '' });
  const userId = crypto.randomUUID();
  const org = crypto.randomUUID();
  const other = crypto.randomUUID();
  const now = new Date();
  const session = { user: { id: userId } } as TrpcContextSession['session'];

  const caller = (organizationId: string | null) =>
    assets.createCaller({ db, session, organizationId });

  const api = caller(org);
  const details = { icon: 'cash', color: 'mint', description: '' } as const;

  const create = async (
    name: string,
    openingAmount = '0',
    organizationId = org,
  ) =>
    (
      await caller(organizationId).createAsset({
        ...details,
        name,
        openingAmount,
      })
    ).data.id;

  beforeAll(async () => {
    await db
      .insertInto('user')
      .values({
        id: userId,
        name: 'Test owner',
        email: `${userId}@example.invalid`,
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      })
      .execute();
    await db
      .insertInto('organization')
      .values(
        [org, other].map((id) => ({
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
      .values(
        [org, other].map((organizationId) => ({
          id: crypto.randomUUID(),
          organizationId,
          userId,
          role: 'owner',
          createdAt: now,
        })),
      )
      .execute();
  });
  afterAll(async () => {
    await db
      .deleteFrom('AssetTransfer')
      .where('organizationId', 'in', [org, other])
      .execute();
    await db
      .deleteFrom('Asset')
      .where('organizationId', 'in', [org, other])
      .execute();
    await db
      .deleteFrom('Stock')
      .where('organizationId', 'in', [org, other])
      .execute();
    await db.deleteFrom('member').where('userId', '=', userId).execute();
    await db
      .deleteFrom('organization')
      .where('id', 'in', [org, other])
      .execute();
    await db.deleteFrom('user').where('id', '=', userId).execute();
    await db.destroy();
  });

  it('preserves cents, records both sides and applies a repeated confirmation once', async () => {
    const fromAssetId = await create('Cash', '1.10');
    const toAssetId = await create('Stock');

    const input = {
      id: crypto.randomUUID(),
      fromAssetId,
      toAssetId,
      amount: '0.90',
      note: 'Supplies',
    };

    const receipts = await Promise.all([
      api.transferAsset(input),
      api.transferAsset(input),
    ]);

    expect(receipts[0]).toEqual(receipts[1]);
    await expect(
      api.transferAsset({ ...input, amount: '0.10' }),
    ).rejects.toMatchObject({ code: 'CONFLICT' });
    const source = (await api.getAsset({ id: fromAssetId })).data;
    const destination = (await api.getAsset({ id: toAssetId })).data;
    expect(source.account.currentAmount).toBe('0.20');
    expect(source.activity).toMatchObject([
      {
        label: 'Sent to',
        party: 'Stock',
        targetType: 'account',
        targetId: toAssetId,
        actor: 'Test owner',
        note: 'Supplies',
      },
    ]);
    expect(destination.account.currentAmount).toBe('0.90');
    expect(destination.activity).toMatchObject([
      {
        label: 'Received from',
        party: 'Cash',
        targetType: 'account',
        targetId: fromAssetId,
      },
    ]);
    expect((await api.getAllAssets({})).data.total).toBe(1.1);
  });

  it('serializes competing debits and rolls back the losing transfer', async () => {
    const fromAssetId = await create('Till', '10');
    const toAssetId = await create('Rent');

    const results = await Promise.allSettled(
      [1, 2].map(() =>
        api.transferAsset({
          id: crypto.randomUUID(),
          fromAssetId,
          toAssetId,
          amount: '7',
          note: '',
        }),
      ),
    );

    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const source = (await api.getAsset({ id: fromAssetId })).data;
    expect(source.account.currentAmount).toBe('3.00');
    expect(source.activity).toHaveLength(1);
    expect(
      (await api.getAsset({ id: toAssetId })).data.account.currentAmount,
    ).toBe('7.00');
  });

  it('guards organization, active state, amount, and account identity', async () => {
    const fromAssetId = await create('Fund', '20');
    const toAssetId = await create('Other', '0', other);

    const input = {
      id: crypto.randomUUID(),
      fromAssetId,
      toAssetId,
      amount: '10',
      note: '',
    };

    await expect(api.transferAsset(input)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
    await expect(api.getAsset({ id: toAssetId })).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    await expect(
      api.setAssetActive({ id: toAssetId, isActive: false }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(
      api.transferAsset({ ...input, toAssetId: fromAssetId }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    const id = await create('Savings');

    for (const amount of ['0', '-1', '1.005', 'NaN', '1e5'])
      await expect(
        api.transferAsset({ ...input, toAssetId: id, amount }),
      ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    await api.setAssetActive({ id, isActive: false });
    await expect(
      api.transferAsset({ ...input, toAssetId: id }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
    await api.setAssetActive({ id, isActive: true });
    await api.updateAsset({ ...details, id, name: 'New name' });
    await api.transferAsset({ ...input, toAssetId: id });
    expect((await api.getAsset({ id })).data.account).toMatchObject({
      currentAmount: '10.00',
      name: 'New name',
    });
  });

  it('counts inactive funds, isolates stock totals, and pages history without duplicates', async () => {
    const before = (await api.getAllAssets({})).data;
    const fromAssetId = await create('Daily collections', '1');
    const toAssetId = await create('Supplier fund');

    for (let i = 0; i < 21; i++) {
      await api.transferAsset({
        id: crypto.randomUUID(),
        fromAssetId,
        toAssetId,
        amount: '0.01',
        note: String(i),
      });
    }

    await api.setAssetActive({ id: fromAssetId, isActive: false });
    await db
      .insertInto('Stock')
      .values(
        [org, other].map((organizationId) => ({
          organizationId,
          sku: crypto.randomUUID(),
          name: 'Test stock',
          category: 'ANALGESIC' as const,
          status: 'IN_STOCK' as const,
          quantity: 3,
          unitPrice: 1.01,
        })),
      )
      .execute();
    const after = (await api.getAllAssets({})).data;
    expect(after.liquid).toBeCloseTo(before.liquid + 1);
    expect(after.physical).toBe(3.03);
    expect(after.total).toBeCloseTo(before.total + 4.03);
    const first = await api.getAsset({ id: toAssetId });
    const next = await api.getAsset({ id: toAssetId, page: 2 });
    expect(first.hasNextPage).toBe(true);
    expect(next.hasNextPage).toBe(false);
    expect(
      new Set(
        [...first.data.activity, ...next.data.activity].map((item) => item.id),
      ).size,
    ).toBe(21);
  });

  it('rejects missing membership and roles without finance permission', async () => {
    await expect(caller(null).getAllAssets({})).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    await expect(
      caller(crypto.randomUUID()).getAllAssets({}),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await db
      .updateTable('member')
      .where('organizationId', '=', other)
      .set({ role: 'doctor' })
      .execute();
    await expect(caller(other).getAllAssets({})).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });
});
