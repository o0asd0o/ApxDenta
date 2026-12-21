import { getPeripheralDisplayStatus } from '@repo/schemas';
import { jsonArrayFrom } from 'kysely/helpers/postgres';

import type { GetPeripheralProductSummaryParams } from '../../get-peripheral-product-summary';
import {
  type PeripheralProductFilterInput,
  applyPeripheralProductFilters,
} from './get-peripheral-products.query';

export type PeripheralProductSummary = {
  productCount: number;
  totalAssetValue: number;
  usedProducts: number;
  notUsedProducts: number;
  draftProducts: number;
};

export const getPeripheralProductSummary = async ({
  ctx,
  input,
}: GetPeripheralProductSummaryParams): Promise<PeripheralProductSummary> => {
  const { db, organizationId } = ctx;

  const rows = await applyPeripheralProductFilters(
    db
      .selectFrom('Peripheral')
      .select(['Peripheral.id', 'Peripheral.price', 'Peripheral.quantity'])
      .select((eb) => {
        return jsonArrayFrom(
          eb
            .selectFrom('PeripheralUnit')
            .select([
              'PeripheralUnit.id',
              'PeripheralUnit.isActive',
              'PeripheralUnit.lifecycleStatus',
              'PeripheralUnit.peripheralSetId',
            ])
            .whereRef('PeripheralUnit.peripheralId', '=', 'Peripheral.id'),
        ).as('units');
      }),
    input as PeripheralProductFilterInput,
    organizationId as string,
  ).execute();

  return rows.reduce<PeripheralProductSummary>(
    (summary, product) => {
      const displayStatus = getPeripheralDisplayStatus(product.units);

      summary.productCount += 1;
      summary.totalAssetValue += product.price * product.quantity;

      if (displayStatus === 'USED') {
        summary.usedProducts += 1;
      } else if (displayStatus === 'NOT_USED') {
        summary.notUsedProducts += 1;
      } else {
        summary.draftProducts += 1;
      }

      return summary;
    },
    {
      productCount: 0,
      totalAssetValue: 0,
      usedProducts: 0,
      notUsedProducts: 0,
      draftProducts: 0,
    },
  );
};
