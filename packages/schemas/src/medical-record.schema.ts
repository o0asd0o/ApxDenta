import { z } from 'zod';

const id = z.string().min(1).max(255);

const version = z.object({
  reservationId: id,
  checkupId: id,
  expectedUpdatedAt: z.date(),
});

const draftOutcome = z.object({
  serviceId: id,
  area: z.enum(['TOOTH', 'MAXILLA', 'MANDIBLE']),
  done: z.boolean(),
  reason: z.string().max(200),
});

const outcome = draftOutcome
  .extend({ reason: z.string().trim().max(200) })
  .refine(
    (row) => !row.done || !row.reason,
    'Only unfinished work can have a reason.',
  );

const item = z.object({ id, quantity: z.number().int().positive().max(9999) });

export const recordPriceSchema = z
  .string()
  .trim()
  .regex(/^\d{1,12}(?:\.\d{1,2})?$/);

const usage = z.object({
  treatmentId: id,
  price: recordPriceSchema.optional(),
  components: z.array(item).max(100),
  medicines: z.array(item).max(100),
});

const advice = z.discriminatedUnion('action', [
  z.object({ action: z.literal('FINISH') }),
  z.object({ action: z.literal('RECOMMEND'), treatmentId: id }),
  z.object({
    action: z.literal('SUGGEST'),
    serviceIds: z.array(id).min(1).max(32),
  }),
]);

export const saveMedicalRecordSchema = version.extend({
  outcomes: z.array(outcome).max(232),
  summary: z.array(usage).max(132),
});

export const recordProgressSchema = z.object({
  step: z.union([z.literal(0), z.literal(1)]),
  outcomes: z.array(draftOutcome).max(232),
  summary: z
    .array(usage.extend({ price: z.string().max(64).optional() }))
    .max(132),
});

export const saveRecordDraftSchema = version.extend({
  progress: recordProgressSchema,
});

export type RecordProgress = z.infer<typeof recordProgressSchema>;

export type SaveRecordDraftInput = z.infer<typeof saveRecordDraftSchema>;

export const finishReservationSchema = version.extend({ advice });

const recordedItem = item.extend({ name: z.string() });

export const medicalRecordSchema = z.object({
  outcomes: z.array(outcome),
  summary: z.array(
    usage.extend({
      price: recordPriceSchema,
      components: z.array(recordedItem),
      medicines: z.array(recordedItem),
    }),
  ),
  advice: z
    .discriminatedUnion('action', [
      advice.options[0],
      advice.options[1].extend({ name: z.string() }),
      advice.options[2],
    ])
    .optional(),
});

export type MedicalRecordData = z.infer<typeof medicalRecordSchema>;

export type SaveMedicalRecordInput = z.infer<typeof saveMedicalRecordSchema>;

export type FinishReservationInput = z.infer<typeof finishReservationSchema>;

export type ServiceOutcome = z.infer<typeof outcome>;

export type TreatmentUsage = z.infer<typeof usage>;
