import type { ReportDateRangeInput } from '@repo/schemas';
import { sql } from 'kysely';

import type { PurchaseCategory } from '@/db';
import {
  buildTimeBuckets,
  calculateChangePercent,
  type ExpenseCategoryEntry,
  getPreviousPeriod,
  mergeExpenseCategories,
  PROCUREMENT_CATEGORY_META,
  resolveGranularity,
  roundMoney,
} from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';

import { reportBucketExpression, toRate } from './__helpers';
import type { ReportAccess } from './get-report-access.query';

type FinancialParams = {
  access: ReportAccess;
  input: ReportDateRangeInput;
};

export const getFinancialReport = async ({
  access,
  input,
}: FinancialParams) => {
  const { db, organizationId } = access;
  const { from, until, timeZone } = input;
  const granularity = resolveGranularity(from, until);
  const { previousFrom, previousUntil } = getPreviousPeriod(from, until);
  const buckets = buildTimeBuckets(from, until, timeZone, granularity);

  const billDate = sql`coalesce(b."paidAt", b."createdAt")`;
  const expenseDate = sql`coalesce(e."paidAt", e."expenseDate")`;
  const purchaseDate = sql`coalesce(p."paidAt", p."purchaseDate")`;
  const stockOrderDate = sql`so."paidAt"`;
  const peripheralDate = sql`per."paidAt"`;

  const billBucket = reportBucketExpression(billDate, granularity, timeZone);

  const expenseBucket = reportBucketExpression(
    expenseDate,
    granularity,
    timeZone,
  );

  const purchaseBucket = reportBucketExpression(
    purchaseDate,
    granularity,
    timeZone,
  );

  const stockOrderBucket = reportBucketExpression(
    stockOrderDate,
    granularity,
    timeZone,
  );

  const peripheralBucket = reportBucketExpression(
    peripheralDate,
    granularity,
    timeZone,
  );

  const [
    incomeRows,
    previousIncomeRow,
    profitSummaryRow,
    unpaidPeriodRow,
    unpaidTotalRow,
    unpaidAgingRows,
    billTypeRows,
    paymentMethodRows,
    expenseRows,
    previousExpenseTableRow,
    purchaseRows,
    previousPurchaseRow,
    stockOrderRows,
    previousStockOrderRow,
    peripheralRows,
    previousPeripheralRow,
    accountRows,
    billInflowByAccount,
    expenseOutflowByAccount,
    purchaseOutflowByAccount,
    stockOrderOutflowByAccount,
    peripheralOutflowByAccount,
    ledgerRows,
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
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('r.organizationId', '=', organizationId)
      .where('a.organizationId', '=', organizationId)
      .where('b.status', '=', 'PAID')
      .where(sql<boolean>`${billDate} >= ${from} and ${billDate} < ${until}`)
      .select([
        sql<number>`count(*)::int`.as('paidCount'),
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as(
          'revenue',
        ),
        sql<
          string | null
        >`case when count(*) = count(b."directCost") then coalesce(sum(round(b.amount::numeric, 2) - b."directCost"), 0) end`.as(
          'grossProfit',
        ),
      ])
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('r.organizationId', '=', organizationId)
      .where('a.organizationId', '=', organizationId)
      .where('b.status', '=', 'UNPAID')
      .where('b.createdAt', '>=', from)
      .where('b.createdAt', '<', until)
      .select([
        sql<number>`count(*)::int`.as('count'),
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as('total'),
      ])
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('r.organizationId', '=', organizationId)
      .where('a.organizationId', '=', organizationId)
      .where('b.status', '=', 'UNPAID')
      .select([
        sql<number>`count(*)::int`.as('count'),
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as('total'),
      ])
      .executeTakeFirstOrThrow(),
    db
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('r.organizationId', '=', organizationId)
      .where('a.organizationId', '=', organizationId)
      .where('b.status', '=', 'UNPAID')
      .select([
        sql<string>`case
          when extract(day from (now() - b."createdAt")) <= 30 then '0_30'
          when extract(day from (now() - b."createdAt")) <= 60 then '31_60'
          when extract(day from (now() - b."createdAt")) <= 90 then '61_90'
          else '90_PLUS'
        end`.as('bucket'),
        sql<number>`count(*)::int`.as('count'),
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as('amount'),
      ])
      .groupBy(sql`bucket`)
      .execute(),
    db
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('r.organizationId', '=', organizationId)
      .where('a.organizationId', '=', organizationId)
      .where(sql<boolean>`${billDate} >= ${from} and ${billDate} < ${until}`)
      .groupBy('b.billType')
      .select([
        'b.billType',
        sql<number>`count(*) filter (where b.status = 'PAID')::int`.as(
          'paidCount',
        ),
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)) filter (where b.status = 'PAID'), 0)`.as(
          'paidAmount',
        ),
        sql<number>`count(*) filter (where b.status = 'UNPAID')::int`.as(
          'unpaidCount',
        ),
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)) filter (where b.status = 'UNPAID'), 0)`.as(
          'unpaidAmount',
        ),
      ])
      .execute(),
    db
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('r.organizationId', '=', organizationId)
      .where('a.organizationId', '=', organizationId)
      .where('b.status', '=', 'PAID')
      .where(sql<boolean>`${billDate} >= ${from} and ${billDate} < ${until}`)
      .groupBy(sql`coalesce(b."methodName", b."paymentType"::text, 'Other')`)
      .select([
        sql<string>`coalesce(b."methodName", b."paymentType"::text, 'Other')`.as(
          'method',
        ),
        sql<number>`count(*)::int`.as('count'),
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as('total'),
      ])
      .orderBy(sql`sum(round(b.amount::numeric, 2))`, 'desc')
      .execute(),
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
      .selectFrom('Asset as a')
      .where('a.organizationId', '=', organizationId)
      .select([
        'a.id',
        'a.name',
        'a.isActive',
        'a.isDefault',
        'a.openingAmount',
        'a.currentAmount',
      ])
      .orderBy('a.isActive', 'desc')
      .orderBy('a.isDefault', 'desc')
      .orderBy('a.name', 'asc')
      .execute(),
    db
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .where('r.organizationId', '=', organizationId)
      .where('b.status', '=', 'PAID')
      .where(sql<boolean>`${billDate} >= ${from} and ${billDate} < ${until}`)
      .groupBy('b.assetId')
      .select([
        'b.assetId',
        sql<string>`coalesce(sum(round(b.amount::numeric, 2)), 0)`.as('total'),
      ])
      .execute(),
    db
      .selectFrom('Expense as e')
      .where('e.organizationId', '=', organizationId)
      .where('e.status', '=', 'PAID')
      .where('e.assetId', 'is not', null)
      .where(
        sql<boolean>`${expenseDate} >= ${from} and ${expenseDate} < ${until}`,
      )
      .groupBy('e.assetId')
      .select([
        'e.assetId',
        sql<string>`coalesce(sum(e.amount), 0)`.as('total'),
      ])
      .execute(),
    db
      .selectFrom('Purchase as p')
      .where('p.organizationId', '=', organizationId)
      .where('p.status', '=', 'PAID')
      .where('p.assetId', 'is not', null)
      .where(
        sql<boolean>`${purchaseDate} >= ${from} and ${purchaseDate} < ${until}`,
      )
      .groupBy('p.assetId')
      .select([
        'p.assetId',
        sql<string>`coalesce(sum(p.amount), 0)`.as('total'),
      ])
      .execute(),
    db
      .selectFrom('StockOrder as so')
      .innerJoin('StockOrderItem as soi', 'soi.orderId', 'so.id')
      .where('so.organizationId', '=', organizationId)
      .where('so.paidAt', 'is not', null)
      .where('so.assetId', 'is not', null)
      .where('so.status', '!=', 'CANCELLED')
      .where(
        sql<boolean>`${stockOrderDate} >= ${from} and ${stockOrderDate} < ${until}`,
      )
      .groupBy('so.assetId')
      .select([
        'so.assetId',
        sql<string>`coalesce(sum(round(soi."unitCost"::numeric, 2) * soi.quantity), 0)`.as(
          'total',
        ),
      ])
      .execute(),
    db
      .selectFrom('Peripheral as per')
      .where('per.organizationId', '=', organizationId)
      .where('per.isActive', '=', true)
      .where('per.paidAt', 'is not', null)
      .where('per.assetId', 'is not', null)
      .where(
        sql<boolean>`${peripheralDate} >= ${from} and ${peripheralDate} < ${until}`,
      )
      .groupBy('per.assetId')
      .select([
        'per.assetId',
        sql<string>`coalesce(sum(round(per.price::numeric, 2) * per.quantity), 0)`.as(
          'total',
        ),
      ])
      .execute(),
    db
      .selectFrom('Bill as b')
      .innerJoin('Reservation as r', 'r.id', 'b.reservationId')
      .innerJoin('Patient as p', 'p.id', 'r.patientId')
      .innerJoin('Staff as s', 's.id', 'r.staffId')
      .innerJoin('Asset as a', 'a.id', 'b.assetId')
      .where('r.organizationId', '=', organizationId)
      .where('a.organizationId', '=', organizationId)
      .where(sql<boolean>`${billDate} >= ${from} and ${billDate} < ${until}`)
      .select([
        'b.id',
        'b.reservationId',
        'b.billType',
        'b.amount',
        'b.directCost',
        'b.status',
        'b.createdAt',
        'b.paidAt',
        'b.methodName',
        'b.paymentType',
        'a.name as accountName',
        sql<string>`concat_ws(' ', p."firstName", p."lastName")`.as(
          'patientName',
        ),
        sql<string>`concat_ws(' ', s."firstName", s."lastName")`.as(
          'doctorName',
        ),
      ])
      .orderBy(sql`coalesce(b."paidAt", b."createdAt")`, 'desc')
      .orderBy('b.id', 'desc')
      .limit(500)
      .execute(),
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

  const netCashflow = roundMoney(totalIncome - totalExpense);
  const previousNetCashflow = roundMoney(previousIncome - previousExpense);

  const inflowsMap = new Map(
    billInflowByAccount.map((row) => [
      row.assetId,
      roundMoney(Number(row.total)),
    ]),
  );

  const outflowsMap = new Map<string, number>();

  for (const row of [
    ...expenseOutflowByAccount,
    ...purchaseOutflowByAccount,
    ...stockOrderOutflowByAccount,
    ...peripheralOutflowByAccount,
  ]) {
    if (!row.assetId) continue;

    outflowsMap.set(
      row.assetId,
      roundMoney((outflowsMap.get(row.assetId) ?? 0) + Number(row.total)),
    );
  }

  let totalLiquidBalance = 0;

  const accounts = accountRows.map((account) => {
    const currentAmount = roundMoney(Number(account.currentAmount));
    totalLiquidBalance += currentAmount;

    return {
      id: account.id,
      name: account.name,
      isActive: account.isActive,
      isDefault: account.isDefault,
      openingAmount:
        account.openingAmount !== null
          ? roundMoney(Number(account.openingAmount))
          : null,
      currentAmount,
      periodInflow: inflowsMap.get(account.id) ?? 0,
      periodOutflow: outflowsMap.get(account.id) ?? 0,
    };
  });

  const paymentMethods = paymentMethodRows.map((row) => {
    const total = roundMoney(Number(row.total));

    return {
      method: row.method,
      count: row.count,
      total,
      sharePercent: toRate(total, totalIncome),
    };
  });

  const billTypes = billTypeRows.map((row) => ({
    billType: row.billType,
    paidCount: row.paidCount,
    paidAmount: roundMoney(Number(row.paidAmount)),
    unpaidCount: row.unpaidCount,
    unpaidAmount: roundMoney(Number(row.unpaidAmount)),
  }));

  const grossProfit =
    profitSummaryRow.grossProfit !== null
      ? roundMoney(Number(profitSummaryRow.grossProfit))
      : null;

  const unpaidInPeriodAmount = roundMoney(Number(unpaidPeriodRow.total));
  const totalBalanceDue = roundMoney(Number(unpaidTotalRow.total));
  const totalBilledInPeriod = roundMoney(totalIncome + unpaidInPeriodAmount);

  const agingMap = new Map(
    unpaidAgingRows.map((row) => [
      row.bucket,
      { count: row.count, amount: roundMoney(Number(row.amount)) },
    ]),
  );

  const agingBuckets = (
    [
      ['0_30', '0-30 days'],
      ['31_60', '31-60 days'],
      ['61_90', '61-90 days'],
      ['90_PLUS', '90+ days'],
    ] as const
  ).map(([key, label]) => {
    const entry = agingMap.get(key);
    const amount = entry?.amount ?? 0;

    return {
      key,
      label,
      count: entry?.count ?? 0,
      amount,
      sharePercent: toRate(amount, totalBalanceDue),
    };
  });

  return {
    granularity,
    summary: {
      collectedRevenue: totalIncome,
      previousRevenue: previousIncome,
      revenueChangePercent: calculateChangePercent(totalIncome, previousIncome),
      collectionRatio: toRate(totalIncome, totalBilledInPeriod),
      paidBillsCount: profitSummaryRow.paidCount,
      unpaidInPeriodAmount,
      unpaidInPeriodCount: unpaidPeriodRow.count,
      totalBalanceDue,
      totalUnpaidBillsCount: unpaidTotalRow.count,
      totalExpenses: totalExpense,
      expenseChangePercent: calculateChangePercent(
        totalExpense,
        previousExpense,
      ),
      netCashflow,
      netCashflowChangePercent: calculateChangePercent(
        netCashflow,
        previousNetCashflow,
      ),
      grossProfit,
      totalLiquidBalance: roundMoney(totalLiquidBalance),
    },
    series,
    agingBuckets,
    paymentMethods,
    billTypes,
    expenseBreakdown: mergeExpenseCategories(categoryEntries),
    accounts,
    ledger: ledgerRows.map((row) => ({
      id: row.id,
      reservationId: row.reservationId,
      date: row.paidAt ?? row.createdAt,
      patientName: row.patientName,
      doctorName: row.doctorName,
      billType: row.billType,
      paymentMethod: row.methodName ?? row.paymentType ?? 'Not settled',
      accountName: row.accountName,
      amount: roundMoney(Number(row.amount)),
      directCost:
        row.directCost !== null ? roundMoney(Number(row.directCost)) : null,
      status: row.status,
    })),
  };
};
