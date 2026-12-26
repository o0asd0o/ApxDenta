import { sql } from 'kysely';

import type { DatabaseInstance, PurchaseCategory } from '@/db';
import { getStockMetrics } from '@/server/routes/stocks/handlers/db-operations/queries/get-stock-metrics.query';

import type { DashboardOverviewInput } from '../../get-overview';
import {
  buildTimeBuckets,
  calculateChangePercent,
  calculatePatientBreakdown,
  type DashboardGranularity,
  type ExpenseCategoryEntry,
  getPreviousPeriod,
  mergeExpenseCategories,
  PROCUREMENT_CATEGORY_META,
  resolveGranularity,
  roundMoney,
} from './__helpers';
import type { DoctorDashboardOverview } from './get-doctor-dashboard.query';

type OverviewQueryParams = {
  db: DatabaseInstance;
  organizationId: string;
  includeFinance: boolean;
  includePhysicalAsset: boolean;
  input: DashboardOverviewInput;
};

const bucketExpression = (
  columnSql: ReturnType<typeof sql>,
  granularity: DashboardGranularity,
  timeZone: string,
) => {
  return sql<string>`to_char(date_trunc(${sql.lit(granularity)}, ((${columnSql})::timestamptz at time zone ${timeZone})), 'YYYY-MM-DD')`;
};

const queryFinanceOverview = async (
  db: DatabaseInstance,
  organizationId: string,
  from: Date,
  until: Date,
  timeZone: string,
) => {
  const granularity = resolveGranularity(from, until);
  const { previousFrom, previousUntil } = getPreviousPeriod(from, until);
  const buckets = buildTimeBuckets(from, until, timeZone, granularity);

  const billDate = sql`coalesce(b."paidAt", b."createdAt")`;
  const expenseDate = sql`coalesce(e."paidAt", e."expenseDate")`;
  const purchaseDate = sql`coalesce(p."paidAt", p."purchaseDate")`;
  const stockOrderDate = sql`so."paidAt"`;
  const peripheralDate = sql`per."paidAt"`;

  const billBucket = bucketExpression(billDate, granularity, timeZone);
  const expenseBucket = bucketExpression(expenseDate, granularity, timeZone);
  const purchaseBucket = bucketExpression(purchaseDate, granularity, timeZone);

  const stockOrderBucket = bucketExpression(
    stockOrderDate,
    granularity,
    timeZone,
  );

  const peripheralBucket = bucketExpression(
    peripheralDate,
    granularity,
    timeZone,
  );

  const [
    incomeRows,
    previousIncomeRow,
    expenseRows,
    previousExpenseTableRow,
    purchaseRows,
    previousPurchaseRow,
    stockOrderRows,
    previousStockOrderRow,
    peripheralRows,
    previousPeripheralRow,
    liquidRow,
  ] = await Promise.all([
    db
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('r.organizationId', '=', organizationId)
      .where('a.organizationId', '=', organizationId)
      .where('b.status', '=', 'PAID')
      .where(sql<boolean>`${billDate} >= ${from} and ${billDate} < ${until}`)
      .select([
        billBucket.as('bucket'),
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as('total'),
      ])
      .groupBy(sql`bucket`)
      .execute(),
    db
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('r.organizationId', '=', organizationId)
      .where('a.organizationId', '=', organizationId)
      .where('b.status', '=', 'PAID')
      .where(
        sql<boolean>`${billDate} >= ${previousFrom} and ${billDate} < ${previousUntil}`,
      )
      .select(
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as('total'),
      )
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Expense as e')
      .innerJoin('ExpenseCategory as ec', 'ec.id', 'e.categoryId')
      .where('e.organizationId', '=', organizationId)
      .where('e.status', '=', 'PAID')
      .where(
        sql<boolean>`${expenseDate} >= ${from} and ${expenseDate} < ${until}`,
      )
      .select([
        expenseBucket.as('bucket'),
        'ec.id as categoryId',
        'ec.slug as categorySlug',
        'ec.name as categoryName',
        'ec.color as categoryColor',
        sql<string>`coalesce(sum(e.amount), 0)`.as('total'),
      ])
      .groupBy([sql`bucket`, 'ec.id', 'ec.slug', 'ec.name', 'ec.color'])
      .execute(),
    db
      .selectFrom('Expense as e')
      .where('e.organizationId', '=', organizationId)
      .where('e.status', '=', 'PAID')
      .where(
        sql<boolean>`${expenseDate} >= ${previousFrom} and ${expenseDate} < ${previousUntil}`,
      )
      .select(sql<string>`coalesce(sum(e.amount), 0)`.as('total'))
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Purchase as p')
      .where('p.organizationId', '=', organizationId)
      .where('p.status', '=', 'PAID')
      .where(
        sql<boolean>`${purchaseDate} >= ${from} and ${purchaseDate} < ${until}`,
      )
      .select([
        purchaseBucket.as('bucket'),
        'p.category',
        sql<string>`coalesce(sum(p.amount), 0)`.as('total'),
      ])
      .groupBy([sql`bucket`, 'p.category'])
      .execute(),
    db
      .selectFrom('Purchase as p')
      .where('p.organizationId', '=', organizationId)
      .where('p.status', '=', 'PAID')
      .where(
        sql<boolean>`${purchaseDate} >= ${previousFrom} and ${purchaseDate} < ${previousUntil}`,
      )
      .select(sql<string>`coalesce(sum(p.amount), 0)`.as('total'))
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('StockOrder as so')
      .innerJoin('StockOrderItem as soi', 'soi.orderId', 'so.id')
      .where('so.organizationId', '=', organizationId)
      .where('so.status', '!=', 'CANCELLED')
      .where('so.paidAt', 'is not', null)
      .where(
        sql<boolean>`${stockOrderDate} >= ${from} and ${stockOrderDate} < ${until}`,
      )
      .select([
        stockOrderBucket.as('bucket'),
        sql<string>`coalesce(sum(round(soi."unitCost"::numeric, 2) * soi.quantity), 0)`.as(
          'total',
        ),
      ])
      .groupBy(sql`bucket`)
      .execute(),
    db
      .selectFrom('StockOrder as so')
      .innerJoin('StockOrderItem as soi', 'soi.orderId', 'so.id')
      .where('so.organizationId', '=', organizationId)
      .where('so.status', '!=', 'CANCELLED')
      .where('so.paidAt', 'is not', null)
      .where(
        sql<boolean>`${stockOrderDate} >= ${previousFrom} and ${stockOrderDate} < ${previousUntil}`,
      )
      .select(
        sql<string>`coalesce(sum(round(soi."unitCost"::numeric, 2) * soi.quantity), 0)`.as(
          'total',
        ),
      )
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Peripheral as per')
      .where('per.organizationId', '=', organizationId)
      .where('per.isActive', '=', true)
      .where('per.paidAt', 'is not', null)
      .where(
        sql<boolean>`${peripheralDate} >= ${from} and ${peripheralDate} < ${until}`,
      )
      .select([
        peripheralBucket.as('bucket'),
        sql<string>`coalesce(sum(round(per.price::numeric, 2) * per.quantity), 0)`.as(
          'total',
        ),
      ])
      .groupBy(sql`bucket`)
      .execute(),
    db
      .selectFrom('Peripheral as per')
      .where('per.organizationId', '=', organizationId)
      .where('per.isActive', '=', true)
      .where('per.paidAt', 'is not', null)
      .where(
        sql<boolean>`${peripheralDate} >= ${previousFrom} and ${peripheralDate} < ${previousUntil}`,
      )
      .select(
        sql<string>`coalesce(sum(round(per.price::numeric, 2) * per.quantity), 0)`.as(
          'total',
        ),
      )
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Asset')
      .where('organizationId', '=', organizationId)
      .select(sql<string>`coalesce(sum("currentAmount"), 0)`.as('total'))
      .executeTakeFirstOrThrow(),
  ]);

  const incomeByBucket = new Map<string, number>();
  const expenseByBucket = new Map<string, number>();

  const categoryEntries: ExpenseCategoryEntry[] = [];

  for (const row of incomeRows) {
    const amount = Number(row.total);
    incomeByBucket.set(
      row.bucket,
      (incomeByBucket.get(row.bucket) ?? 0) + amount,
    );
  }

  for (const row of expenseRows) {
    const amount = Number(row.total);
    expenseByBucket.set(
      row.bucket,
      (expenseByBucket.get(row.bucket) ?? 0) + amount,
    );
    categoryEntries.push({
      category: row.categorySlug ?? row.categoryId,
      label: row.categoryName,
      color: row.categoryColor,
      amount,
    });
  }

  for (const row of purchaseRows) {
    const amount = Number(row.total);
    expenseByBucket.set(
      row.bucket,
      (expenseByBucket.get(row.bucket) ?? 0) + amount,
    );
    const key = row.category as PurchaseCategory;
    const meta = PROCUREMENT_CATEGORY_META[key];
    categoryEntries.push({
      category: key,
      label: meta.label,
      color: meta.color,
      amount,
    });
  }

  for (const row of stockOrderRows) {
    const amount = Number(row.total);
    expenseByBucket.set(
      row.bucket,
      (expenseByBucket.get(row.bucket) ?? 0) + amount,
    );
    categoryEntries.push({
      category: 'STOCK_ORDERS',
      label: PROCUREMENT_CATEGORY_META.STOCK_ORDERS.label,
      color: PROCUREMENT_CATEGORY_META.STOCK_ORDERS.color,
      amount,
    });
  }

  for (const row of peripheralRows) {
    const amount = Number(row.total);
    expenseByBucket.set(
      row.bucket,
      (expenseByBucket.get(row.bucket) ?? 0) + amount,
    );
    categoryEntries.push({
      category: 'EQUIPMENT',
      label: PROCUREMENT_CATEGORY_META.EQUIPMENT.label,
      color: PROCUREMENT_CATEGORY_META.EQUIPMENT.color,
      amount,
    });
  }

  let totalIncome = 0;
  let totalExpense = 0;

  const series = buckets.map((bucket) => {
    const income = roundMoney(incomeByBucket.get(bucket.key) ?? 0);
    const expense = roundMoney(expenseByBucket.get(bucket.key) ?? 0);
    const net = roundMoney(income - expense);
    totalIncome += income;
    totalExpense += expense;

    return {
      key: bucket.key,
      label: bucket.label,
      rangeLabel: bucket.rangeLabel,
      income,
      expense,
      net,
    };
  });

  totalIncome = roundMoney(totalIncome);
  totalExpense = roundMoney(totalExpense);

  const previousIncome = roundMoney(Number(previousIncomeRow.total));

  const previousExpense = roundMoney(
    Number(previousExpenseTableRow.total) +
      Number(previousPurchaseRow.total) +
      Number(previousStockOrderRow.total) +
      Number(previousPeripheralRow.total),
  );

  const totalNetCashflow = roundMoney(totalIncome - totalExpense);
  const previousNetCashflow = roundMoney(previousIncome - previousExpense);
  const breakdown = mergeExpenseCategories(categoryEntries);

  return {
    granularity,
    liquidBalance: roundMoney(Number(liquidRow.total)),
    cashflow: {
      totalNetCashflow,
      previousNetCashflow,
      changePercent: calculateChangePercent(
        totalNetCashflow,
        previousNetCashflow,
      ),
      series,
    },
    incomeExpense: {
      totalIncome,
      previousIncome,
      incomeChangePercent: calculateChangePercent(totalIncome, previousIncome),
      totalExpense,
      previousExpense,
      expenseChangePercent: calculateChangePercent(
        totalExpense,
        previousExpense,
      ),
      series,
    },
    expenses: {
      totalExpense,
      breakdown,
      topExpenses: breakdown.slice(0, 4),
    },
  };
};

const queryPatientsSummary = async (
  db: DatabaseInstance,
  organizationId: string,
  from: Date,
  until: Date,
) => {
  const [newPatientsRow, returningPatientsRow] = await Promise.all([
    db
      .selectFrom('Patient')
      .where('Patient.organizationId', '=', organizationId)
      .where('Patient.createdAt', '>=', from)
      .where('Patient.createdAt', '<', until)
      .select(sql<number>`count(*)::int`.as('count'))
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Reservation as r')
      .innerJoin('Patient as p', 'p.id', 'r.patientId')
      .where('r.organizationId', '=', organizationId)
      .where('p.organizationId', '=', organizationId)
      .where('r.isArchived', '=', false)
      .where('r.status', 'not in', ['CANCELLED', 'NO_SHOW'])
      .where('r.startTime', '>=', from)
      .where('r.startTime', '<', until)
      .where('p.createdAt', '<', from)
      .select(sql<number>`count(distinct r."patientId")::int`.as('count'))
      .executeTakeFirstOrThrow(),
  ]);

  return calculatePatientBreakdown(
    newPatientsRow.count,
    returningPatientsRow.count,
  );
};

const queryPopularTreatments = async (
  db: DatabaseInstance,
  organizationId: string,
  from: Date,
  until: Date,
) => {
  const rows = await db
    .selectFrom('Reservation as r')
    .innerJoin('Treatment as t', 't.id', 'r.initialTreatmentId')
    .where('r.organizationId', '=', organizationId)
    .where('t.organizationId', '=', organizationId)
    .where('r.isArchived', '=', false)
    .where('r.status', 'not in', ['CANCELLED', 'NO_SHOW'])
    .where('r.startTime', '>=', from)
    .where('r.startTime', '<', until)
    .groupBy(['t.id', 't.name'])
    .select([
      't.id',
      't.name',
      sql<number>`count(r.id)::int`.as('bookingsCount'),
      sql<
        number | null
      >`(select round(avg(rt.rate)::numeric, 1)::float8 from "Rating" rt where rt."treatmentId" = t.id)`.as(
        'averageRating',
      ),
      sql<number>`(select count(*)::int from "Rating" rt where rt."treatmentId" = t.id)`.as(
        'ratingCount',
      ),
    ])
    .orderBy(sql`count(r.id)`, 'desc')
    .orderBy('t.name', 'asc')
    .limit(4)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    bookingsCount: row.bookingsCount,
    averageRating: row.averageRating,
    ratingCount: row.ratingCount,
  }));
};

const queryStockAvailability = async (
  db: DatabaseInstance,
  organizationId: string,
) => {
  const [metrics, lowStockItems] = await Promise.all([
    getStockMetrics({ db, organizationId }),
    db
      .selectFrom('Stock')
      .where('Stock.organizationId', '=', organizationId)
      .where('Stock.status', 'in', ['LOW_STOCK', 'OUT_OF_STOCK'])
      .select([
        'Stock.id',
        'Stock.name',
        'Stock.quantity',
        'Stock.status',
        'Stock.unit',
      ])
      .orderBy('Stock.quantity', 'asc')
      .orderBy('Stock.name', 'asc')
      .limit(5)
      .execute(),
  ]);

  const total = metrics.totalStocks;

  const toPercent = (count: number) =>
    total > 0 ? Math.round((count / total) * 1000) / 10 : 0;

  return {
    totalAsset: roundMoney(metrics.totalInventoryValue),
    totalProduct: metrics.totalStocks,
    inStockCount: metrics.inStockCount,
    lowStockCount: metrics.lowStockCount,
    outOfStockCount: metrics.outOfStockCount,
    availablePercent: toPercent(metrics.inStockCount),
    lowStockPercent: toPercent(metrics.lowStockCount),
    outOfStockPercent: toPercent(metrics.outOfStockCount),
    lowStockItems,
  };
};

export type DashboardFinanceOverview = Awaited<
  ReturnType<typeof queryFinanceOverview>
>;

export type DashboardPatientsSummary = Awaited<
  ReturnType<typeof queryPatientsSummary>
>;

export type DashboardPopularTreatmentItem = Awaited<
  ReturnType<typeof queryPopularTreatments>
>[number];

export type DashboardStockAvailabilityOverview = Awaited<
  ReturnType<typeof queryStockAvailability>
>;

export type DashboardOverviewData = {
  canViewFinance: boolean;
  canViewPhysicalAsset: boolean;
  finance: DashboardFinanceOverview | null;
  patients: DashboardPatientsSummary | null;
  popularTreatments: DashboardPopularTreatmentItem[];
  stockAvailability: DashboardStockAvailabilityOverview | null;
  doctorOverview: DoctorDashboardOverview | null;
};

export const getDashboardOverview = async ({
  db,
  organizationId,
  includeFinance,
  includePhysicalAsset,
  input,
}: OverviewQueryParams): Promise<DashboardOverviewData> => {
  const [finance, patients, popularTreatments, stockAvailability] =
    await Promise.all([
      includeFinance
        ? queryFinanceOverview(
            db,
            organizationId,
            input.from,
            input.until,
            input.timeZone,
          )
        : Promise.resolve(null),
      queryPatientsSummary(db, organizationId, input.from, input.until),
      queryPopularTreatments(db, organizationId, input.from, input.until),
      includePhysicalAsset
        ? queryStockAvailability(db, organizationId)
        : Promise.resolve(null),
    ]);

  return {
    canViewFinance: includeFinance,
    canViewPhysicalAsset: includePhysicalAsset,
    finance,
    patients,
    popularTreatments,
    stockAvailability,
    doctorOverview: null,
  };
};
