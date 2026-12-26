import type { DatabaseInstance } from '@/db';
import { getStartingPrice } from '@/server/routes/treatments/handlers/db-operations/queries/get-all-treatments.query';

export async function getRecordOptions(
  db: DatabaseInstance,
  organizationId: string,
  includePrices = true,
) {
  const components = await db
    .selectFrom('MedicalComponent')
    .select(['id', 'name'])
    .where('organizationId', '=', organizationId)
    .orderBy('name')
    .execute();

  const medicines = await db
    .selectFrom('Stock')
    .select(['id', 'name', 'sku'])
    .where('organizationId', '=', organizationId)
    .orderBy('name')
    .execute();

  const rawDefaults = await db
    .selectFrom('TreatmentComponent as c')
    .innerJoin('Treatment as t', 't.id', 'c.treatmentId')
    .innerJoin('MedicalComponent as m', 'm.id', 'c.medicalComponentId')
    .where('t.organizationId', '=', organizationId)
    .where('m.organizationId', '=', organizationId)
    .select([
      'm.id',
      'c.quantity',
      'c.free',
      'c.freeUpTo',
      't.id as treatmentId',
    ])
    .orderBy('m.name')
    .execute();

  const defaults = includePrices
    ? rawDefaults
    : rawDefaults.map(({ id, quantity, treatmentId }) => ({
        id,
        quantity,
        free: null,
        freeUpTo: null,
        treatmentId,
      }));

  const prices: { id: string; price: number | null }[] = includePrices
    ? await db
        .selectFrom('Treatment')
        .where('organizationId', '=', organizationId)
        .select('id')
        .select((eb) => getStartingPrice(eb).as('price'))
        .execute()
    : [];

  return {
    components,
    medicines,
    defaults,
    prices,
    canViewPrices: includePrices,
  };
}
