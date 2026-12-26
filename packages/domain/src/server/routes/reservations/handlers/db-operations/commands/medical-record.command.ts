import type {
  FinishReservationInput,
  SaveMedicalRecordInput,
  SaveRecordDraftInput,
  TreatmentUsage,
  MedicalRecordData,
} from '@repo/schemas';

import type { DatabaseInstance } from '@/db';
import * as errors from '@/server/common/errors';

import { getCheckupContext } from '../queries/get-medical-checkup.query';
import { getRecordOptions } from '../queries/get-record-options.query';

type Version = Omit<FinishReservationInput, 'advice'>;

const invalid = (message: string) => errors.invalid('Medical Record', message);

async function getVisit(
  db: DatabaseInstance,
  organizationId: string,
  input: Version,
) {
  const { reservation, current, treatments } = await getCheckupContext(
    db,
    organizationId,
    input.reservationId,
    true,
  );

  if (reservation.status !== 'PENDING' && reservation.status !== 'ENCOUNTER')
    throw invalid('This reservation is closed.');

  if (reservation.startTime.getTime() > Date.now())
    throw invalid('The reservation has not started.');

  if (
    !current ||
    current.id !== input.checkupId ||
    current.updatedAt.getTime() !== input.expectedUpdatedAt.getTime()
  ) {
    throw invalid('Checkup or record changed. Reopen the reservation.');
  }

  return { current, treatments };
}

type Checkup = Awaited<ReturnType<typeof getVisit>>['current'];

function completedTreatments(
  current: Checkup,
  outcomes: SaveMedicalRecordInput['outcomes'],
  partial = false,
) {
  if (
    !current.record &&
    current.medicalServices.some((s) => s.status === 'DONE')
  )
    throw invalid('This visit already has completed services.');

  const expected = new Map<string, string>();

  for (const s of current.medicalServices) {
    if (s.approved) expected.set('TOOTH:' + s.id, s.treatmentId);
  }

  for (const s of current.cosmeticServices) {
    if (!s.approved) continue;

    if (s.maxilla) expected.set('MAXILLA:' + s.id, s.treatmentId);

    if (s.mandible) expected.set('MANDIBLE:' + s.id, s.treatmentId);
  }

  const completed = new Set<string>();

  for (const row of outcomes) {
    const key = row.area + ':' + row.serviceId;
    const treatment = expected.get(key);

    if (!treatment) throw invalid('Check the approved treatments and areas.');
    expected.delete(key);

    if (row.done) completed.add(treatment);
  }

  if (!partial && expected.size)
    throw invalid('Record each approved tooth and arch.');

  return completed;
}

function withNames(
  items: TreatmentUsage['components'],
  options: { id: string; name: string }[],
) {
  const names = new Map(options.map((o) => [o.id, o.name]));

  return items.map(({ id, quantity }) => {
    const name = names.get(id);

    if (!name) throw invalid('Check the selected components and medicines.');
    names.delete(id);

    return { id, quantity, name };
  });
}

export const clearRecordDrafts = (
  db: DatabaseInstance,
  organizationId: string,
  checkupId: string,
) =>
  db
    .deleteFrom('MedicalRecordDraft')
    .where('organizationId', '=', organizationId)
    .where('checkupId', '=', checkupId)
    .execute();

const formatCatalogPrice = (value: number | null | undefined) => {
  const amount =
    value !== null &&
    value !== undefined &&
    Number.isFinite(value) &&
    value >= 0
      ? value
      : 0;

  return amount.toFixed(2);
};

export const saveRecordDraft = (
  db: DatabaseInstance,
  organizationId: string,
  userId: string,
  input: SaveRecordDraftInput,
  canEditPrices = true,
) =>
  db.transaction().execute(async (trx) => {
    const { current } = await getVisit(trx, organizationId, input);
    const { checkupId } = input;
    completedTreatments(
      current,
      input.progress.outcomes,
      input.progress.step === 0,
    );

    const progress = canEditPrices
      ? input.progress
      : {
          ...input.progress,
          summary: input.progress.summary.map(
            ({ price: _price, ...row }) => row,
          ),
        };

    await trx
      .insertInto('MedicalRecordDraft')
      .values({ checkupId, organizationId, userId, progress })
      .onConflict((oc) =>
        oc
          .columns(['checkupId', 'userId'])
          .doUpdateSet({ progress })
          .where('MedicalRecordDraft.organizationId', '=', organizationId),
      )
      .execute();

    return { reservationId: input.reservationId };
  });

export const saveMedicalRecord = (
  db: DatabaseInstance,
  organizationId: string,
  userId: string,
  input: SaveMedicalRecordInput,
  canEditPrices = true,
) =>
  db.transaction().execute(async (trx) => {
    const { current } = await getVisit(trx, organizationId, input);

    const completed = completedTreatments(current, input.outcomes);
    const options = await getRecordOptions(trx, organizationId, true);

    const existingPrices = new Map(
      (current.record?.summary ?? []).map((row) => [
        row.treatmentId,
        row.price,
      ]),
    );

    const catalogPrices = new Map(
      options.prices.map((row) => [row.id, row.price]),
    );

    const summary = input.summary.map((row) => {
      if (!completed.delete(row.treatmentId))
        throw invalid('Check the completed treatments.');

      let price: string;

      if (canEditPrices) {
        if (row.price === undefined)
          throw invalid('Enter a price for each completed treatment.');
        price = row.price;
      } else {
        price =
          existingPrices.get(row.treatmentId) ??
          formatCatalogPrice(catalogPrices.get(row.treatmentId));
      }

      return {
        treatmentId: row.treatmentId,
        price,
        components: withNames(row.components, options.components),
        medicines: withNames(row.medicines, options.medicines),
      };
    });

    if (completed.size) throw invalid('Review every completed treatment.');

    const updatedAt = new Date(
      Math.max(Date.now(), current.updatedAt.getTime() + 1),
    );

    const record: MedicalRecordData = { outcomes: input.outcomes, summary };
    await trx
      .updateTable('MedicalCheckup')
      .set({ record, updatedAt, recordedById: userId, recordedAt: updatedAt })
      .where('id', '=', current.id)
      .execute();

    for (const done of [true, false]) {
      const ids = input.outcomes.flatMap((s) =>
        s.area === 'TOOTH' && s.done === done ? [s.serviceId] : [],
      );

      if (ids.length)
        await trx
          .updateTable('MedicalService')
          .set({ status: done ? 'DONE' : 'PENDING' })
          .where('medicalCheckupId', '=', current.id)
          .where('organizationId', '=', organizationId)
          .where('id', 'in', ids)
          .execute();
    }

    await clearRecordDrafts(trx, organizationId, current.id);
    await trx
      .deleteFrom('MedicalCheckupDraft')
      .where('reservationId', '=', input.reservationId)
      .where('organizationId', '=', organizationId)
      .execute();

    return { reservationId: input.reservationId };
  });

export const finishReservation = (
  db: DatabaseInstance,
  organizationId: string,
  input: FinishReservationInput,
) =>
  db.transaction().execute(async (trx) => {
    const { current, treatments } = await getVisit(trx, organizationId, input);

    if (!current.record)
      throw invalid('Save a medical record before finishing.');
    const { advice } = input;
    const record = current.record;

    if (advice.action === 'RECOMMEND') {
      const treatment = treatments.find((t) => t.id === advice.treatmentId);

      if (!treatment) throw invalid('Select an assigned treatment.');
      record.advice = { ...advice, name: treatment.name };
    } else {
      if (advice.action === 'SUGGEST') {
        const remaining = new Set(
          current.medicalServices.flatMap((s) =>
            s.toothNumber && s.status === 'PENDING' ? [s.id] : [],
          ),
        );

        if (!advice.serviceIds.every((id) => remaining.delete(id)))
          throw invalid('Select untreated teeth from this visit.');
      }

      record.advice = advice;
    }

    const updatedAt = new Date();
    await clearRecordDrafts(trx, organizationId, current.id);
    await trx
      .updateTable('MedicalCheckup')
      .set({ record, updatedAt })
      .where('id', '=', current.id)
      .execute();
    await trx
      .updateTable('Reservation')
      .set({ status: 'DONE', updatedAt })
      .where('id', '=', input.reservationId)
      .where('organizationId', '=', organizationId)
      .execute();

    return { reservationId: input.reservationId };
  });
