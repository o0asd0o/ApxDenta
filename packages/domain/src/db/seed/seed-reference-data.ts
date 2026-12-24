import type { Transaction } from 'kysely';

import type { DB } from '../prisma/out/types';
import { buildPhHolidaysForYear } from '../seeder-fixtures/ph-holidays';
import { specialistRecords } from '../seeder-fixtures/specialist-records';
import { TOOTH_CONDITION_FIXTURES } from '../seeder-fixtures/tooth-conditions';

export type ReferenceDataResult = {
  specialistIdsByCode: Map<string, string>;
  toothConditionIdsByCode: Map<string, string>;
  holidayIds: string[];
};

export const seedReferenceData = async (
  trx: Transaction<DB>,
  startedAt: Date,
): Promise<ReferenceDataResult> => {
  const existingSpecialists = await trx
    .selectFrom('SpecialistsRecord')
    .select(['id', 'code'])
    .execute();

  const specialistIdsByCode = new Map(
    existingSpecialists.map((row) => [row.code, row.id]),
  );

  for (const record of specialistRecords) {
    if (!specialistIdsByCode.has(record.code)) {
      const inserted = await trx
        .insertInto('SpecialistsRecord')
        .values({
          title: record.specialty,
          description: record.description,
          code: record.code,
          createdAt: startedAt,
          updatedAt: startedAt,
        })
        .returning(['id', 'code'])
        .executeTakeFirstOrThrow();

      specialistIdsByCode.set(inserted.code, inserted.id);
    }
  }

  for (const condition of TOOTH_CONDITION_FIXTURES) {
    await trx
      .insertInto('ToothCondition')
      .values({
        code: condition.code,
        name: condition.name,
      })
      .onConflict((oc) => oc.column('code').doNothing())
      .execute();
  }

  const allToothConditions = await trx
    .selectFrom('ToothCondition')
    .select(['id', 'code'])
    .execute();

  const toothConditionIdsByCode = new Map(
    allToothConditions.map((row) => [row.code, row.id]),
  );

  const existingDefaultHolidays = await trx
    .selectFrom('DayOff')
    .select(['id', 'name'])
    .where('isDefault', '=', true)
    .execute();

  const existingHolidayByName = new Map(
    existingDefaultHolidays.map((row) => [row.name, row.id]),
  );

  const holidaysForYear = buildPhHolidaysForYear(startedAt.getFullYear());
  const holidayIds: string[] = [];

  for (const holiday of holidaysForYear) {
    const existingId = existingHolidayByName.get(holiday.name);

    if (existingId) {
      await trx
        .updateTable('DayOff')
        .set({
          from: holiday.from,
          to: holiday.to,
          repeat: true,
        })
        .where('id', '=', existingId)
        .execute();

      holidayIds.push(existingId);
    } else {
      const inserted = await trx
        .insertInto('DayOff')
        .values({
          name: holiday.name,
          from: holiday.from,
          to: holiday.to,
          repeat: true,
          isDefault: true,
        })
        .returning('id')
        .executeTakeFirstOrThrow();

      holidayIds.push(inserted.id);
    }
  }

  return {
    specialistIdsByCode,
    toothConditionIdsByCode,
    holidayIds,
  };
};
