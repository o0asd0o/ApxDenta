import type { ExpressionBuilder } from 'kysely';

import type { DB } from '@/db';
import type {
  TreatmentCategory,
  TreatmentStatus,
  TreatmentVisitType,
} from '@/db/prisma/out/enums';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

import type { GetAllTreatmentsParams } from '../../get-all-treatments';

type GetAllTreatmentsQueryParams = GetAllTreatmentsParams & {
  organizationId: string;
  includePricing: boolean;
  assignedStaffId?: string;
};

export type TreatmentListItem = {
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
  averageRating: number | null;
  totalReviews: number | null;
  averageDuration: number | null;
  pricePerDuration?: number;
  startingPrice?: number | null;
};

type TreatmentPageResult = {
  items: TreatmentListItem[];
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
  endCursor: string | null;
  count: number;
};

const TREATMENT_BASE_COLUMNS = [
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

export const getAllTreatments = async ({
  ctx,
  input,
  organizationId,
  includePricing,
  assignedStaffId,
}: GetAllTreatmentsQueryParams): Promise<TreatmentPageResult> => {
  let baseQuery = ctx.db
    .selectFrom('Treatment')
    .where('Treatment.organizationId', '=', organizationId)
    .where('Treatment.isArchived', '=', false)
    .where(
      'Treatment.status',
      'in',
      input.status === 'ACTIVE' ? ['FINALIZED', 'SAMPLE'] : ['INACTIVE'],
    )
    .select(TREATMENT_BASE_COLUMNS)
    .select((eb) =>
      eb
        .selectFrom('Rating')
        .whereRef('Rating.treatmentId', '=', 'Treatment.id')
        .select(({ fn }) => fn.avg<number>('Rating.rate').as('avgRating'))
        .as('averageRating'),
    )
    .select((eb) =>
      eb
        .selectFrom('Review')
        .whereRef('Review.treatmentId', '=', 'Treatment.id')
        .select(({ fn }) => fn.count<number>('Review.id').as('totalReviews'))
        .as('totalReviews'),
    )
    .select((eb) => getAverageDuration(eb).as('averageDuration'));

  if (input.orderBy?.field === 'name') {
    baseQuery = baseQuery.orderBy('Treatment.name', input.orderBy.direction);
  } else {
    baseQuery = baseQuery.orderBy('Treatment.createdAt', 'desc');
  }

  if (input.treatmentIdIn && input.treatmentIdIn.length > 0) {
    baseQuery = baseQuery.where('Treatment.id', 'in', input.treatmentIdIn);
  }

  if (assignedStaffId) {
    baseQuery = baseQuery.where(({ exists, selectFrom }) =>
      exists(
        selectFrom('_StaffAssignedTreatment')
          .innerJoin('Staff', 'Staff.id', '_StaffAssignedTreatment.A')
          .select('_StaffAssignedTreatment.A')
          .whereRef('_StaffAssignedTreatment.B', '=', 'Treatment.id')
          .where('_StaffAssignedTreatment.A', '=', assignedStaffId)
          .where('Staff.organizationId', '=', organizationId),
      ),
    );
  }

  if (input.search) {
    baseQuery = baseQuery.where((eb) => {
      const search = input.search?.toLowerCase();

      return eb.or([
        eb(ctx.db.fn('lower', ['Treatment.name']), 'like', `%${search}%`),
        eb(
          ctx.db.fn('lower', ['Treatment.description']),
          'like',
          `%${search}%`,
        ),
      ]);
    });
  }

  if (input.type) {
    baseQuery = baseQuery.where('Treatment.visitType', '=', input.type);
  }

  if (input.rating?.[0] && input.rating?.[1]) {
    baseQuery = baseQuery.where((eb) => filterRatingRange(eb, input.rating));
  }

  if (
    includePricing &&
    input.priceRange?.[0] !== undefined &&
    input.priceRange?.[1] !== undefined
  ) {
    baseQuery = baseQuery.where((eb) => filterPriceRange(eb, input.priceRange));
  }

  if (includePricing) {
    const pricedQuery = baseQuery
      .select('Treatment.pricePerDuration')
      .select((eb) => getStartingPrice(eb).as('startingPrice'));

    if (input.perPage) {
      return executeWithOffsetPagination(pricedQuery, {
        page: input.page || 1,
        perPage: input.perPage,
        excludeTotalCount: input.excludeTotalCount,
      });
    }

    const items = await pricedQuery.execute();

    return {
      items,
      hasNextPage: false,
      hasPrevPage: false,
      endCursor: null,
      count: items.length,
    };
  }

  if (input.perPage) {
    return executeWithOffsetPagination(baseQuery, {
      page: input.page || 1,
      perPage: input.perPage,
      excludeTotalCount: input.excludeTotalCount,
    });
  }

  const items = await baseQuery.execute();

  return {
    items,
    hasNextPage: false,
    hasPrevPage: false,
    endCursor: null,
    count: items.length,
  };
};

export const getAverageDuration = (eb: ExpressionBuilder<DB, 'Treatment'>) => {
  return eb
    .case()
    .when('Treatment.visitType', '=', 'MULTIPLE_VISIT')
    .then(
      eb
        .selectFrom('TreatmentVisit')
        .innerJoin('Treatment as T', 'TreatmentVisit.treatmentId', 'T.id')
        .whereRef('TreatmentVisit.treatmentId', '=', 'Treatment.id')
        .select(({ fn }) => fn.avg<number>('T.duration').as('avgDuration')),
    )
    .else(null)
    .end();
};

export const getStartingPrice = (eb: ExpressionBuilder<DB, 'Treatment'>) => {
  return eb
    .case()
    .when('Treatment.visitType', '=', 'SINGLE_VISIT')
    .then(
      eb(
        eb.ref('Treatment.pricePerDuration'),
        '*',
        eb.ref('Treatment.duration'),
      ),
    )
    .else(
      eb
        .selectFrom('TreatmentVisit')
        .innerJoin('Treatment as T', 'TreatmentVisit.treatmentId', 'T.id')
        .whereRef('TreatmentVisit.treatmentId', '=', 'Treatment.id')
        .select(({ fn, eb: subEb, ref: subRef }) =>
          fn
            .min<number>(
              subEb(subRef('T.pricePerDuration'), '*', subRef('T.duration')),
            )
            .as('minPrice'),
        ),
    )
    .end();
};

const filterRatingRange = (
  { eb, selectFrom }: ExpressionBuilder<DB, 'Treatment'>,
  rating?: number[],
) => {
  return eb(
    selectFrom('Rating')
      .select(({ fn }) => fn.avg<number>('Rating.rate').as('avgRating'))
      .whereRef('Rating.treatmentId', '=', 'Treatment.id'),
    '>=',
    rating?.[0] as number,
  ).and(
    eb(
      selectFrom('Rating')
        .select(({ fn }) => fn.avg<number>('Rating.rate').as('avgRating'))
        .whereRef('Rating.treatmentId', '=', 'Treatment.id'),
      '<=',
      rating?.[1] as number,
    ),
  );
};

const filterPriceRange = (
  eb: ExpressionBuilder<DB, 'Treatment'>,
  priceRange?: number[],
) => {
  const { ref, selectFrom, fn, and } = eb;

  const calculatedPrice = eb
    .case()
    .when(ref('Treatment.visitType'), '=', 'SINGLE_VISIT')
    .then(eb(ref('Treatment.pricePerDuration'), '*', ref('Treatment.duration')))
    .else(
      selectFrom('TreatmentVisit')
        .innerJoin('Treatment as T', 'TreatmentVisit.treatmentId', 'T.id')
        .whereRef('TreatmentVisit.treatmentId', '=', 'Treatment.id')
        .select(({ eb: subEb, ref: subRef }) =>
          fn
            .min(subEb(subRef('T.pricePerDuration'), '*', subRef('T.duration')))
            .as('minPrice'),
        ),
    )
    .end();

  return and([
    eb(calculatedPrice, '>=', priceRange?.[0] as number),
    eb(calculatedPrice, '<=', priceRange?.[1] as number),
  ]);
};
