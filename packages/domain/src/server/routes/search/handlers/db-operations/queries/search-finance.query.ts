import type { GlobalSearchHit } from '@repo/schemas';
import { sql } from 'kysely';

import type { EntitySearchParams } from './search-clinic.query';
import {
  buildFuzzyMatchCondition,
  buildRelevanceRank,
  extractNumericToken,
  formatEnumLabel,
  formatPesoAmount,
} from './search-matcher';

export const searchBills = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const billIdText = sql<string>`"Bill"."id"::text`;
  const billCode = sql<string>`concat('#', "Bill"."id"::text)`;
  const patientName = sql<string>`concat_ws(' ', "Patient"."firstName", "Patient"."lastName")`;
  const primaryExpr = sql<string>`concat_ws(' ', ${billCode}, ${patientName})`;
  const secondaryExpr = sql<string>`concat_ws(' ', "Bill"."methodName", replace("Bill"."status"::text, '_', ' '), replace("Bill"."billType"::text, '_', ' '))`;
  const numericToken = extractNumericToken(term);

  const matchExpressions = [
    billIdText,
    billCode,
    patientName,
    sql<string>`"Bill"."methodName"`,
    sql<string>`replace("Bill"."status"::text, '_', ' ')`,
    sql<string>`replace("Bill"."billType"::text, '_', ' ')`,
  ];

  const baseCondition = buildFuzzyMatchCondition(matchExpressions, term);

  const matchCondition = numericToken
    ? sql<boolean>`(${baseCondition} OR "Bill"."id"::text ILIKE ${`${numericToken}%`})`
    : baseCondition;

  const rank = numericToken
    ? sql<number>`CASE
        WHEN "Bill"."id"::text = ${numericToken} THEN 120
        WHEN "Bill"."id"::text ILIKE ${`${numericToken}%`} THEN 95
        ELSE ${buildRelevanceRank(primaryExpr, secondaryExpr, term)}
      END`
    : buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('Bill')
    .innerJoin('Reservation', 'Reservation.id', 'Bill.reservationId')
    .innerJoin('Patient', 'Patient.id', 'Reservation.patientId')
    .where('Reservation.organizationId', '=', organizationId)
    .where(matchCondition)
    .select([
      'Bill.id',
      'Bill.amount',
      'Bill.status',
      'Bill.billType',
      'Bill.methodName',
      'Patient.firstName as patientFirstName',
      'Patient.lastName as patientLastName',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Bill.createdAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => {
    const patient = `${row.patientFirstName} ${row.patientLastName}`.trim();

    const subtitleParts = [
      patient,
      formatEnumLabel(row.billType),
      row.methodName,
    ].filter(Boolean);

    return {
      id: String(row.id),
      kind: 'bill' as const,
      title: `Bill #${row.id} · ${formatPesoAmount(row.amount)}`,
      subtitle: subtitleParts.join(' · '),
      meta: formatEnumLabel(row.status),
    };
  });
};

export const searchExpenses = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const primaryExpr = sql<string>`concat_ws(' ', "Expense"."expenseNumber", "Expense"."title")`;
  const secondaryExpr = sql<string>`concat_ws(' ', "Expense"."invoiceNumber", "Vendor"."name", "ExpenseCategory"."name")`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      sql<string>`"Expense"."expenseNumber"`,
      sql<string>`"Expense"."title"`,
      sql<string>`"Expense"."invoiceNumber"`,
      sql<string>`"Vendor"."name"`,
      sql<string>`"ExpenseCategory"."name"`,
    ],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('Expense')
    .innerJoin('ExpenseCategory', 'ExpenseCategory.id', 'Expense.categoryId')
    .leftJoin('Vendor', 'Vendor.id', 'Expense.vendorId')
    .where('Expense.organizationId', '=', organizationId)
    .where(matchCondition)
    .select([
      'Expense.id',
      'Expense.expenseNumber',
      'Expense.title',
      'ExpenseCategory.name as categoryName',
      'Expense.amount',
      'Expense.status',
      'Vendor.name as vendorName',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Expense.expenseDate', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'expense' as const,
    title: `${row.title} (${row.expenseNumber})`,
    subtitle: [
      row.vendorName,
      row.categoryName,
      row.amount !== null ? formatPesoAmount(row.amount) : 'Amount TBD',
    ]
      .filter(Boolean)
      .join(' · '),
    meta: formatEnumLabel(row.status),
  }));
};

export const searchPurchases = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const primaryExpr = sql<string>`concat_ws(' ', "Purchase"."purchaseNumber", "Purchase"."title")`;
  const secondaryExpr = sql<string>`concat_ws(' ', "Purchase"."invoiceNumber", "Vendor"."name", replace("Purchase"."category"::text, '_', ' '))`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      sql<string>`"Purchase"."purchaseNumber"`,
      sql<string>`"Purchase"."title"`,
      sql<string>`"Purchase"."invoiceNumber"`,
      sql<string>`"Vendor"."name"`,
      sql<string>`replace("Purchase"."category"::text, '_', ' ')`,
    ],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('Purchase')
    .leftJoin('Vendor', 'Vendor.id', 'Purchase.vendorId')
    .where('Purchase.organizationId', '=', organizationId)
    .where(matchCondition)
    .select([
      'Purchase.id',
      'Purchase.purchaseNumber',
      'Purchase.title',
      'Purchase.category',
      'Purchase.amount',
      'Purchase.status',
      'Vendor.name as vendorName',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Purchase.purchaseDate', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'purchase' as const,
    title: `${row.title} (${row.purchaseNumber})`,
    subtitle: [
      row.vendorName,
      formatEnumLabel(row.category),
      formatPesoAmount(row.amount),
    ]
      .filter(Boolean)
      .join(' · '),
    meta: formatEnumLabel(row.status),
  }));
};

export const searchVendors = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const primaryExpr = sql<string>`concat_ws(' ', "Vendor"."name", "Vendor"."shortName")`;
  const secondaryExpr = sql<string>`concat_ws(' ', "Vendor"."contactPerson", "Vendor"."email", "Vendor"."contactNumber")`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      sql<string>`"Vendor"."name"`,
      sql<string>`"Vendor"."shortName"`,
      sql<string>`"Vendor"."contactPerson"`,
      sql<string>`"Vendor"."email"`,
      sql<string>`"Vendor"."contactNumber"`,
    ],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('Vendor')
    .where('Vendor.organizationId', '=', organizationId)
    .where(matchCondition)
    .select([
      'Vendor.id',
      'Vendor.name',
      'Vendor.shortName',
      'Vendor.contactPerson',
      'Vendor.email',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Vendor.updatedAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'vendor' as const,
    title: row.shortName ? `${row.name} (${row.shortName})` : row.name,
    subtitle:
      [row.contactPerson, row.email].filter(Boolean).join(' · ') || 'Vendor',
  }));
};

export const searchClinicAccounts = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const primaryExpr = sql<string>`"Asset"."name"`;
  const secondaryExpr = sql<string>`COALESCE("Asset"."description", '')`;

  const matchCondition = buildFuzzyMatchCondition(
    [primaryExpr, secondaryExpr],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('Asset')
    .where('Asset.organizationId', '=', organizationId)
    .where('Asset.isActive', '=', true)
    .where(matchCondition)
    .select([
      'Asset.id',
      'Asset.name',
      'Asset.description',
      'Asset.currentAmount',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Asset.updatedAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'clinicAccount' as const,
    title: row.name,
    subtitle: row.description || 'Clinic Account',
    meta: formatPesoAmount(row.currentAmount),
  }));
};

export const searchPaymentMethods = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const primaryExpr = sql<string>`"PaymentMethod"."name"`;
  const secondaryExpr = sql<string>`concat_ws(' ', "PaymentMethod"."bankName", "PaymentMethod"."accountName", replace("PaymentMethod"."kind"::text, '_', ' '))`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      primaryExpr,
      sql<string>`"PaymentMethod"."bankName"`,
      sql<string>`"PaymentMethod"."accountName"`,
      sql<string>`replace("PaymentMethod"."kind"::text, '_', ' ')`,
    ],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('PaymentMethod')
    .where('PaymentMethod.organizationId', '=', organizationId)
    .where('PaymentMethod.isActive', '=', true)
    .where(matchCondition)
    .select([
      'PaymentMethod.id',
      'PaymentMethod.name',
      'PaymentMethod.kind',
      'PaymentMethod.bankName',
      'PaymentMethod.accountName',
    ])
    .orderBy(rank, 'desc')
    .orderBy('PaymentMethod.updatedAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'paymentMethod' as const,
    title: row.name,
    subtitle:
      [row.bankName, row.accountName, formatEnumLabel(row.kind)]
        .filter(Boolean)
        .join(' · ') || 'Payment Method',
  }));
};
