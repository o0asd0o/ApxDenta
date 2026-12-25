import type {
  CreateRecurringExpenseInput,
  DeleteRecurringExpenseInput,
  GenerateRecurringExpenseNowInput,
  ToggleRecurringExpenseStatusInput,
  UpdateRecurringExpenseInput,
} from '@repo/schemas';
import type { Transaction } from 'kysely';

import type { DatabaseInstance } from '@/db';
import type { DB } from '@/db/prisma/out/types';
import * as errors from '@/server/common/errors';
import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

import { resolveOrCreateExpenseCategory } from '../_shared/expense-categories';
import {
  advanceRecurringDueDate,
  buildInitialRecurringSchedule,
  subtractUtcDays,
  toUtcDateOnly,
} from '../_shared/recurring-schedule';
import { assertVendorInOrg, buildExpenseNumber } from './expense.command';

const MAX_OCCURRENCES_PER_RUN = 60;

async function insertRecurringOccurrence(
  tx: Transaction<DB>,
  rule: {
    id: string;
    title: string;
    categoryId: string;
    amountMode: 'FIXED' | 'VARIABLE';
    amount: string | null;
    note: string | null;
    vendorId: string | null;
    userId: string | null;
    staffId: string | null;
    organizationId: string;
  },
  dueDate: Date,
) {
  const inserted = await tx
    .insertInto('Expense')
    .values({
      expenseNumber: buildExpenseNumber(dueDate),
      title: rule.title,
      categoryId: rule.categoryId,
      amount: rule.amount,
      isAmountEstimated: rule.amountMode === 'VARIABLE' && rule.amount !== null,
      expenseDate: dueDate,
      note: rule.note,
      status: 'UNPAID',
      vendorId: rule.vendorId,
      recurringExpenseId: rule.id,
      scheduledForDate: dueDate,
      userId: rule.userId,
      staffId: rule.staffId,
      organizationId: rule.organizationId,
    })
    .onConflict((oc) =>
      oc.columns(['recurringExpenseId', 'scheduledForDate']).doNothing(),
    )
    .returning('id')
    .executeTakeFirst();

  return Boolean(inserted);
}

export async function materializeDueRecurringExpenses(
  db: DatabaseInstance,
  options?: { organizationId?: string; asOf?: Date },
) {
  const asOfUtc = toUtcDateOnly(options?.asOf ?? new Date());

  let candidateQuery = db
    .selectFrom('RecurringExpense')
    .select('id')
    .where('status', '=', 'ACTIVE')
    .where('nextGenerateDate', '<=', asOfUtc)
    .orderBy('nextGenerateDate', 'asc');

  if (options?.organizationId) {
    candidateQuery = candidateQuery.where(
      'organizationId',
      '=',
      options.organizationId,
    );
  }

  const candidates = await candidateQuery.execute();

  if (candidates.length === 0) {
    return { generatedCount: 0, processedSchedules: 0 };
  }

  let generatedCount = 0;
  let processedSchedules = 0;

  for (const candidate of candidates) {
    const result = await db.transaction().execute(async (tx) => {
      const rule = await tx
        .selectFrom('RecurringExpense')
        .selectAll()
        .where('id', '=', candidate.id)
        .where('status', '=', 'ACTIVE')
        .where('nextGenerateDate', '<=', asOfUtc)
        .forUpdate()
        .skipLocked()
        .executeTakeFirst();

      if (!rule) return { created: 0, touched: false };

      let currentDue = toUtcDateOnly(rule.nextDueDate);
      let currentGen = toUtcDateOnly(rule.nextGenerateDate);
      const endDate = rule.endDate ? toUtcDateOnly(rule.endDate) : null;
      let status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' = rule.status;
      let created = 0;
      let iterations = 0;

      while (
        status === 'ACTIVE' &&
        currentGen.getTime() <= asOfUtc.getTime() &&
        iterations < MAX_OCCURRENCES_PER_RUN
      ) {
        if (endDate && currentDue.getTime() > endDate.getTime()) {
          status = 'COMPLETED';
          break;
        }

        const wasCreated = await insertRecurringOccurrence(
          tx,
          {
            id: rule.id,
            title: rule.title,
            categoryId: rule.categoryId,
            amountMode: rule.amountMode,
            amount: rule.amount !== null ? String(rule.amount) : null,
            note: rule.note,
            vendorId: rule.vendorId,
            userId: rule.userId,
            staffId: rule.staffId,
            organizationId: rule.organizationId,
          },
          currentDue,
        );

        if (wasCreated) {
          created += 1;
        }

        const nextDue = advanceRecurringDueDate(
          currentDue,
          rule.frequency,
          rule.interval,
          rule.anchorDay,
        );

        currentDue = nextDue;
        currentGen = subtractUtcDays(nextDue, rule.generateDaysBefore);

        if (endDate && currentDue.getTime() > endDate.getTime()) {
          status = 'COMPLETED';
        }

        iterations += 1;
      }

      const now = new Date();

      await tx
        .updateTable('RecurringExpense')
        .set({
          nextDueDate: currentDue,
          nextGenerateDate: currentGen,
          lastGeneratedAt: created > 0 ? now : rule.lastGeneratedAt,
          status,
          updatedAt: now,
        })
        .where('id', '=', rule.id)
        .execute();

      return { created, touched: true };
    });

    if (result.touched) {
      processedSchedules += 1;
      generatedCount += result.created;
    }
  }

  return { generatedCount, processedSchedules };
}

export async function createRecurringExpenseCommand(
  access: Access,
  input: CreateRecurringExpenseInput,
) {
  const { db, organizationId, userId, staffId } = access;

  const created = await db.transaction().execute(async (tx) => {
    await assertVendorInOrg(tx, organizationId, input.vendorId);

    const category = await resolveOrCreateExpenseCategory(
      tx,
      organizationId,
      input.categoryName,
    );

    const schedule = buildInitialRecurringSchedule({
      startDate: input.startDate,
      endDate: input.endDate,
      generateDaysBefore: input.generateDaysBefore,
    });

    return tx
      .insertInto('RecurringExpense')
      .values({
        title: input.title,
        categoryId: category.id,
        amountMode: input.amountMode,
        amount: input.amount,
        frequency: input.frequency,
        interval: input.interval,
        anchorDay: schedule.anchorDay,
        startDate: schedule.startDateUtc,
        endDate: schedule.endDateUtc,
        generateDaysBefore: input.generateDaysBefore,
        nextDueDate: schedule.nextDueDate,
        nextGenerateDate: schedule.nextGenerateDate,
        status: 'ACTIVE',
        note: input.note?.trim() || null,
        vendorId: input.vendorId ?? null,
        userId,
        staffId,
        organizationId,
      })
      .returning('id')
      .executeTakeFirstOrThrow();
  });

  await materializeDueRecurringExpenses(db, { organizationId });

  return created;
}

export async function updateRecurringExpenseCommand(
  access: Access,
  input: UpdateRecurringExpenseInput,
) {
  const { db, organizationId } = access;

  const updated = await db.transaction().execute(async (tx) => {
    const existing = await tx
      .selectFrom('RecurringExpense')
      .selectAll()
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!existing) {
      throw errors.notFound('RecurringExpense', { id: input.id });
    }

    await assertVendorInOrg(tx, organizationId, input.vendorId);

    const category = await resolveOrCreateExpenseCategory(
      tx,
      organizationId,
      input.categoryName,
    );

    const startDateUtc = toUtcDateOnly(input.startDate);
    const endDateUtc = input.endDate ? toUtcDateOnly(input.endDate) : null;
    const anchorDay = startDateUtc.getUTCDate();

    const nextDueDate =
      existing.lastGeneratedAt === null
        ? startDateUtc
        : toUtcDateOnly(existing.nextDueDate);

    const nextGenerateDate = subtractUtcDays(
      nextDueDate,
      input.generateDaysBefore,
    );

    let nextStatus = existing.status;

    if (endDateUtc && nextDueDate.getTime() > endDateUtc.getTime()) {
      nextStatus = 'COMPLETED';
    } else if (existing.status === 'COMPLETED') {
      nextStatus = 'ACTIVE';
    }

    return tx
      .updateTable('RecurringExpense')
      .set({
        title: input.title,
        categoryId: category.id,
        amountMode: input.amountMode,
        amount: input.amount,
        frequency: input.frequency,
        interval: input.interval,
        anchorDay,
        startDate: startDateUtc,
        endDate: endDateUtc,
        generateDaysBefore: input.generateDaysBefore,
        nextDueDate,
        nextGenerateDate,
        status: nextStatus,
        note: input.note?.trim() || null,
        vendorId: input.vendorId ?? null,
        updatedAt: new Date(),
      })
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .returning('id')
      .executeTakeFirstOrThrow();
  });

  await materializeDueRecurringExpenses(db, { organizationId });

  return updated;
}

export async function toggleRecurringExpenseStatusCommand(
  access: Access,
  input: ToggleRecurringExpenseStatusInput,
) {
  const { db, organizationId } = access;

  const updated = await db.transaction().execute(async (tx) => {
    const existing = await tx
      .selectFrom('RecurringExpense')
      .select(['id', 'status'])
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!existing) {
      throw errors.notFound('RecurringExpense', { id: input.id });
    }

    if (existing.status === 'COMPLETED') {
      throw errors.invalid(
        'RecurringExpense',
        'Completed schedules cannot be resumed without extending the end date.',
      );
    }

    return tx
      .updateTable('RecurringExpense')
      .set({
        status: input.status,
        updatedAt: new Date(),
      })
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .returning('id')
      .executeTakeFirstOrThrow();
  });

  if (input.status === 'ACTIVE') {
    await materializeDueRecurringExpenses(db, { organizationId });
  }

  return updated;
}

export async function generateRecurringExpenseNowCommand(
  access: Access,
  input: GenerateRecurringExpenseNowInput,
) {
  const { db, organizationId } = access;

  return db.transaction().execute(async (tx) => {
    const rule = await tx
      .selectFrom('RecurringExpense')
      .selectAll()
      .where('id', '=', input.id)
      .where('organizationId', '=', organizationId)
      .forUpdate()
      .executeTakeFirst();

    if (!rule) {
      throw errors.notFound('RecurringExpense', { id: input.id });
    }

    if (rule.status === 'COMPLETED') {
      throw errors.invalid(
        'RecurringExpense',
        'This recurring schedule has already completed.',
      );
    }

    const dueDate = toUtcDateOnly(rule.nextDueDate);
    const endDate = rule.endDate ? toUtcDateOnly(rule.endDate) : null;

    if (endDate && dueDate.getTime() > endDate.getTime()) {
      throw errors.invalid(
        'RecurringExpense',
        'Next occurrence is past the schedule end date.',
      );
    }

    const created = await insertRecurringOccurrence(
      tx,
      {
        id: rule.id,
        title: rule.title,
        categoryId: rule.categoryId,
        amountMode: rule.amountMode,
        amount: rule.amount !== null ? String(rule.amount) : null,
        note: rule.note,
        vendorId: rule.vendorId,
        userId: rule.userId,
        staffId: rule.staffId,
        organizationId: rule.organizationId,
      },
      dueDate,
    );

    const nextDue = advanceRecurringDueDate(
      dueDate,
      rule.frequency,
      rule.interval,
      rule.anchorDay,
    );

    const nextGen = subtractUtcDays(nextDue, rule.generateDaysBefore);

    const nextStatus =
      endDate && nextDue.getTime() > endDate.getTime()
        ? 'COMPLETED'
        : rule.status;

    const now = new Date();

    await tx
      .updateTable('RecurringExpense')
      .set({
        nextDueDate: nextDue,
        nextGenerateDate: nextGen,
        lastGeneratedAt: created ? now : rule.lastGeneratedAt,
        status: nextStatus,
        updatedAt: now,
      })
      .where('id', '=', rule.id)
      .execute();

    return { id: rule.id, generated: created };
  });
}

export async function deleteRecurringExpenseCommand(
  access: Access,
  input: DeleteRecurringExpenseInput,
) {
  const { db, organizationId } = access;

  const deleted = await db
    .deleteFrom('RecurringExpense')
    .where('id', '=', input.id)
    .where('organizationId', '=', organizationId)
    .returning('id')
    .executeTakeFirst();

  if (!deleted) {
    throw errors.notFound('RecurringExpense', { id: input.id });
  }

  return deleted;
}
