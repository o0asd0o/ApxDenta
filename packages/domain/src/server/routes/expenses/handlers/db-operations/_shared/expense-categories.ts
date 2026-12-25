import type { Kysely, Transaction } from 'kysely';

import type { DB } from '@/db/prisma/out/types';

export const DEFAULT_EXPENSE_CATEGORIES = [
  { slug: 'RENT', name: 'Rent & Lease', color: '#0ea5e9' },
  { slug: 'LAB_FEES', name: 'Lab Fees', color: '#ef4444' },
  { slug: 'UTILITIES', name: 'Utilities', color: '#8b5cf6' },
  { slug: 'MAINTENANCE', name: 'Maintenance', color: '#06b6d4' },
  { slug: 'SOFTWARE', name: 'Software', color: '#6366f1' },
  { slug: 'MARKETING', name: 'Marketing', color: '#f97316' },
  { slug: 'OTHER', name: 'Other', color: '#64748b' },
] as const;

const CUSTOM_CATEGORY_PALETTE = [
  '#14b8a6',
  '#ec4899',
  '#84cc16',
  '#f59e0b',
  '#3b82f6',
  '#a855f7',
  '#e11d48',
  '#0891b2',
  '#65a30d',
  '#d97706',
] as const;

export const normalizeExpenseCategoryName = (name: string) =>
  name.trim().replaceAll(/\s+/g, ' ').toLowerCase();

export const cleanExpenseCategoryName = (name: string) =>
  name.trim().replaceAll(/\s+/g, ' ');

export const pickExpenseCategoryColor = (normalizedName: string) => {
  let hash = 0;

  for (let i = 0; i < normalizedName.length; i += 1) {
    hash = (hash * 31 + normalizedName.charCodeAt(i)) >>> 0;
  }

  return (
    CUSTOM_CATEGORY_PALETTE[hash % CUSTOM_CATEGORY_PALETTE.length] ?? '#0ea5e9'
  );
};

export async function ensureDefaultExpenseCategories(
  db: Kysely<DB> | Transaction<DB>,
  organizationId: string,
) {
  const existing = await db
    .selectFrom('ExpenseCategory')
    .select('id')
    .where('organizationId', '=', organizationId)
    .limit(1)
    .executeTakeFirst();

  if (existing) return;

  await db
    .insertInto('ExpenseCategory')
    .values(
      DEFAULT_EXPENSE_CATEGORIES.map((category) => ({
        name: category.name,
        normalizedName: normalizeExpenseCategoryName(category.name),
        slug: category.slug,
        color: category.color,
        organizationId,
      })),
    )
    .onConflict((oc) => oc.doNothing())
    .execute();
}

export async function listExpenseCategories(
  db: Kysely<DB> | Transaction<DB>,
  organizationId: string,
) {
  await ensureDefaultExpenseCategories(db, organizationId);

  return db
    .selectFrom('ExpenseCategory')
    .select(['id', 'name', 'color', 'slug'])
    .where('organizationId', '=', organizationId)
    .orderBy('name', 'asc')
    .execute();
}

export async function resolveOrCreateExpenseCategory(
  tx: Kysely<DB> | Transaction<DB>,
  organizationId: string,
  rawName: string,
) {
  await ensureDefaultExpenseCategories(tx, organizationId);

  const name = cleanExpenseCategoryName(rawName);
  const normalizedName = normalizeExpenseCategoryName(name);

  const byNormalized = await tx
    .selectFrom('ExpenseCategory')
    .select(['id', 'name', 'color', 'slug'])
    .where('organizationId', '=', organizationId)
    .where('normalizedName', '=', normalizedName)
    .executeTakeFirst();

  if (byNormalized) return byNormalized;

  const upperSlug = name.toUpperCase();

  const bySlug = await tx
    .selectFrom('ExpenseCategory')
    .select(['id', 'name', 'color', 'slug'])
    .where('organizationId', '=', organizationId)
    .where('slug', '=', upperSlug)
    .executeTakeFirst();

  if (bySlug) return bySlug;

  const color = pickExpenseCategoryColor(normalizedName);

  await tx
    .insertInto('ExpenseCategory')
    .values({
      name,
      normalizedName,
      slug: null,
      color,
      organizationId,
    })
    .onConflict((oc) =>
      oc.columns(['organizationId', 'normalizedName']).doNothing(),
    )
    .execute();

  return tx
    .selectFrom('ExpenseCategory')
    .select(['id', 'name', 'color', 'slug'])
    .where('organizationId', '=', organizationId)
    .where('normalizedName', '=', normalizedName)
    .executeTakeFirstOrThrow();
}
