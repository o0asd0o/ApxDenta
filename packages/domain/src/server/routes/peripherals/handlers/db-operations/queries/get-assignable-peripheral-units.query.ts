import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetAssignablePeripheralUnitsParams } from '../../get-assignable-peripheral-units';

export function getAssignablePeripheralUnits({
  ctx: { db, organizationId },
  input,
}: GetAssignablePeripheralUnitsParams) {
  let query = db
    .selectFrom('PeripheralUnit as u')
    .innerJoin('Peripheral as p', 'p.id', 'u.peripheralId')
    .leftJoin('File as f', 'f.id', 'p.fileId')
    .select([
      'u.id',
      'u.identifier',
      'p.name as peripheralName',
      'p.sku as peripheralSku',
      'p.category as peripheralCategory',
      'f.url as imageUrl',
    ])
    .where('u.organizationId', '=', organizationId)
    .where('p.organizationId', '=', organizationId)
    .where('p.isActive', '=', true)
    .where('u.isActive', '=', true)
    .where('u.lifecycleStatus', '=', 'ACTIVE')
    .where('u.peripheralSetId', 'is', null);

  if (input.search) {
    const match = `%${input.search}%`;
    query = query.where((eb) =>
      eb.or([
        eb('u.identifier', 'ilike', match),
        eb('p.name', 'ilike', match),
        eb('p.sku', 'ilike', match),
      ]),
    );
  }

  return executeWithOffsetPagination(
    query.orderBy('p.name').orderBy('u.identifier').orderBy('u.id'),
    {
      page: input.page,
      perPage: input.perPage,
      excludeTotalCount: true,
    },
  );
}
