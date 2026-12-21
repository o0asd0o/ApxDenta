import { sql } from 'kysely';

import type { Access } from './get-access.query';

export async function getAllAssets({
  db,
  organizationId,
  canCreate,
  canUpdate,
}: Access) {
  const [accounts, inventory] = await Promise.all([
    db
      .selectFrom('Asset')
      .where('organizationId', '=', organizationId)
      .select([
        'id',
        'name',
        'color',
        'icon',
        'description',
        'currentAmount',
        'isActive',
      ])
      .orderBy('isDefault', 'desc')
      .orderBy('createdAt')
      .orderBy('id')
      .execute(),
    db
      .selectNoFrom((eb) => [
        eb
          .selectFrom('Stock')
          .select(
            sql<string>`coalesce(sum(round("unitPrice"::numeric,2) * quantity),0)`.as(
              'value',
            ),
          )
          .where('organizationId', '=', organizationId)
          .as('stock'),
        eb
          .selectFrom('Peripheral')
          .select(
            sql<string>`coalesce(sum(round(price::numeric,2) * quantity),0)`.as(
              'value',
            ),
          )
          .where('organizationId', '=', organizationId)
          .where('isActive', '=', true)
          .as('equipment'),
      ])
      .executeTakeFirstOrThrow(),
  ]);

  const liquidCents = accounts.reduce(
    (sum, account) => sum + Math.round(Number(account.currentAmount) * 100),
    0,
  );

  const physicalCents = Math.round(Number(inventory.stock) * 100);

  return {
    accounts,
    canCreate,
    canUpdate,
    liquid: liquidCents / 100,
    physicalPHP: Number(inventory.equipment),
    physical: physicalCents / 100,
    total: (liquidCents + physicalCents) / 100,
  };
}
