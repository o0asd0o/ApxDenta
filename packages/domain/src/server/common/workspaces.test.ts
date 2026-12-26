import { afterAll, beforeAll, describe, it, expect } from 'vitest';

import { createDb } from '@/db';
import type { TrpcContextSession } from '@/server/types';

const databaseUrl = process.env.ACCOUNTS_TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)('protected clinic procedures', () => {
  const db = createDb({ databaseUrl: databaseUrl ?? '' });
  const id = crypto.randomUUID();
  const now = new Date();

  const ctx = {
    db,
    organizationId: id,
    session: { user: { id } } as TrpcContextSession['session'],
  };

  beforeAll(async () => {
    await db
      .insertInto('organization')
      .values({ id, name: id, slug: id, slogan: '', createdAt: now })
      .execute();
    await db
      .insertInto('user')
      .values({
        id,
        email: id + '@example.invalid',
        name: 'Viewer',
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      })
      .execute();
    await db
      .insertInto('member')
      .values({
        id,
        userId: id,
        organizationId: id,
        role: 'owner',
        createdAt: now,
      })
      .execute();
  });
  afterAll(async () => {
    await db.deleteFrom('member').where('id', '=', id).execute();
    await db.deleteFrom('organization').where('id', '=', id).execute();
    await db.deleteFrom('user').where('id', '=', id).execute();
    await db.destroy();
  });

  it.each(['owner', 'admin', 'genStaff', 'doctor'] as const)(
    'uses current %s membership even for an existing session',
    async (role) => {
      const { default: router } = await import('@/server');
      const api = router.createCaller(ctx);
      await db
        .updateTable('member')
        .where('id', '=', id)
        .set({ role })
        .execute();
      const viewer = await api.staffs.getViewerContext();
      expect(viewer.data.role).toBe(role);
      await expect(
        api.reservations.getBookingDoctors({}),
      ).resolves.toMatchObject({ data: [] });
      await expect(api.reservations.getBookingSets({})).resolves.toMatchObject({
        data: [],
      });
      const denied = { code: 'FORBIDDEN' };

      if (role === 'doctor' || role === 'genStaff') {
        await expect(
          api.staffs.getAllStaffs({ type: 'DOCTOR' }),
        ).rejects.toMatchObject(denied);
        await expect(
          api.treatments.archiveTreatment({ treatmentIds: [id] }),
        ).rejects.toMatchObject(denied);
        await expect(api.assets.getAllAssets({})).rejects.toMatchObject(denied);
      } else {
        await expect(
          api.staffs.getAllStaffs({ type: 'DOCTOR' }),
        ).resolves.toMatchObject({ data: [] });
        await expect(api.assets.getAllAssets({})).resolves.toMatchObject({
          status: 'SUCCESS',
        });
      }

      if (role === 'doctor') {
        await expect(api.stocks.getStock({ id })).rejects.toMatchObject(denied);
        await expect(
          api.peripherals.getPeripheralSets({}),
        ).rejects.toMatchObject(denied);
        await expect(
          api.paymentMethods.getAllPaymentMethods({}),
        ).rejects.toMatchObject(denied);
      } else {
        await expect(
          api.peripherals.getPeripheralSets({}),
        ).resolves.toMatchObject({ data: [] });
        await expect(api.reports.getAccess({})).resolves.toMatchObject({
          data: {
            permissions: {
              canViewFinance: role !== 'genStaff',
              canViewPhysicalAsset: true,
            },
          },
        });
      }
    },
  );
});
