import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';
import type {
  GracePeriodUnit,
  TreatmentCategory,
  TreatmentStatus,
  TreatmentVisitType,
} from '@/db/prisma/out/enums';

import { getAverageDuration } from './get-all-treatments.query';

export type TreatmentDetail = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  name: string;
  category: TreatmentCategory;
  visitType: TreatmentVisitType;
  duration: number;
  status: TreatmentStatus;
  unit: string | null;
  organizationId: string | null;
  description: string;
  isArchived: boolean;
  averageDuration: number | null;
  pricePerDuration?: number;
  components: {
    id: string;
    free: boolean | null;
    freeUpTo: number | null;
    quantity: number;
    medicalComponentId: string;
    medicalComponent: {
      name: string;
      price?: number;
    } | null;
  }[];
  visits: {
    id: string;
    sequence: number;
    gracePeriod: number | null;
    gracePeriodUnit: GracePeriodUnit | null;
    visitTreatment: {
      name: string;
      id: string;
      description: string;
    } | null;
  }[];
};

const TREATMENT_DETAIL_COLUMNS = [
  'Treatment.id',
  'Treatment.createdAt',
  'Treatment.updatedAt',
  'Treatment.name',
  'Treatment.category',
  'Treatment.visitType',
  'Treatment.duration',
  'Treatment.status',
  'Treatment.unit',
  'Treatment.organizationId',
  'Treatment.description',
  'Treatment.isArchived',
] as const;

export const getTreatmentById = async (
  db: DatabaseInstance,
  organizationId: string,
  treatmentId: string,
  includePricing: boolean,
): Promise<TreatmentDetail> => {
  const baseQuery = db
    .selectFrom('Treatment')
    .select(TREATMENT_DETAIL_COLUMNS)
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('TreatmentVisit')
          .select([
            'TreatmentVisit.id',
            'TreatmentVisit.sequence',
            'TreatmentVisit.gracePeriod',
            'TreatmentVisit.gracePeriodUnit',
            (ieb1) =>
              jsonObjectFrom(
                ieb1
                  .selectFrom('Treatment')
                  .whereRef(
                    'Treatment.id',
                    '=',
                    'TreatmentVisit.visitTreatmentId',
                  )
                  .where('Treatment.organizationId', '=', organizationId)
                  .select([
                    'Treatment.name',
                    'Treatment.id',
                    'Treatment.description',
                  ]),
              ).as('visitTreatment'),
          ])
          .whereRef('TreatmentVisit.treatmentId', '=', 'Treatment.id'),
      ).as('visits'),
    )
    .select((eb) => getAverageDuration(eb).as('averageDuration'))
    .where('Treatment.id', '=', treatmentId)
    .where('Treatment.organizationId', '=', organizationId);

  if (includePricing) {
    return baseQuery
      .select('Treatment.pricePerDuration')
      .select((eb) =>
        jsonArrayFrom(
          eb
            .selectFrom('TreatmentComponent')
            .select([
              'TreatmentComponent.id',
              'TreatmentComponent.free',
              'TreatmentComponent.freeUpTo',
              'TreatmentComponent.quantity',
              'TreatmentComponent.medicalComponentId',
              (ieb1) =>
                jsonObjectFrom(
                  ieb1
                    .selectFrom('MedicalComponent')
                    .whereRef(
                      'MedicalComponent.id',
                      '=',
                      'TreatmentComponent.medicalComponentId',
                    )
                    .select([
                      'MedicalComponent.name',
                      'MedicalComponent.price',
                    ]),
                ).as('medicalComponent'),
            ])
            .whereRef('TreatmentComponent.treatmentId', '=', 'Treatment.id'),
        ).as('components'),
      )
      .executeTakeFirstOrThrow();
  }

  return baseQuery
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('TreatmentComponent')
          .select([
            'TreatmentComponent.id',
            'TreatmentComponent.free',
            'TreatmentComponent.freeUpTo',
            'TreatmentComponent.quantity',
            'TreatmentComponent.medicalComponentId',
            (ieb1) =>
              jsonObjectFrom(
                ieb1
                  .selectFrom('MedicalComponent')
                  .whereRef(
                    'MedicalComponent.id',
                    '=',
                    'TreatmentComponent.medicalComponentId',
                  )
                  .select(['MedicalComponent.name']),
              ).as('medicalComponent'),
          ])
          .whereRef('TreatmentComponent.treatmentId', '=', 'Treatment.id'),
      ).as('components'),
    )
    .executeTakeFirstOrThrow();
};
