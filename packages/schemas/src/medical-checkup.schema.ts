import { z } from 'zod';

const id = z.string().min(1);
const note = z.string().trim().max(1000);
const pressure = z.number().int().positive().max(999);
const history = z.array(z.string().trim().min(1).max(150)).max(100);
const side = z.enum(['NO', 'LEFT', 'RIGHT', 'BOTH']);

export const medicalDataSchema = z.object({
  bloodPressureMm: pressure,
  bloodPressureHg: pressure,
  particularSickness: history,
  allergies: history,
});

export const oralCheckSchema = z.object({
  occlusi: z.enum(['NORMAL', 'CROSS', 'STEEP']),
  torusPalatinus: z.enum(['NO', 'SMALL', 'MEDIUM', 'LARGE', 'MULTIPLE']),
  torusMandibularis: side,
  palatum: side,
  diastema: note,
  anomalous: note,
  othersNotListed: note,
});

const agreement = z.object({
  approved: z.boolean(),
  unapprovedReason: note,
});

const medicalService = z.object({
  toothNumber: z
    .number()
    .int()
    .refine((n) => /^[1-4][1-8]$/.test(String(n))),
  toothConditionId: id,
  treatmentId: id,
  note,
});
const cosmeticService = z
  .object({
    maxilla: z.boolean(),
    mandible: z.boolean(),
    condition: note,
    treatmentId: z.string().min(1, 'Select a cosmetic treatment.'),
  })
  .refine((item) => item.maxilla || item.mandible, 'Select at least one arch.');

const plan = z.object({
  medicalServices: z.array(medicalService).max(32),
  cosmeticServices: z.array(cosmeticService).max(100),
});

function validatePlan(
  { medicalServices, cosmeticServices }: z.infer<typeof plan>,
  ctx: z.RefinementCtx,
) {
  if (!medicalServices.length && !cosmeticServices.length) {
    ctx.addIssue({
      code: 'custom',
      message: 'Add a medical or cosmetic service.',
    });
  }
  if (
    new Set(medicalServices.map((s) => s.toothNumber)).size !==
    medicalServices.length
  ) {
    ctx.addIssue({
      code: 'custom',
      message: 'Each tooth can appear only once.',
    });
  }
  for (const arch of ['maxilla', 'mandible'] as const) {
    const treatments = cosmeticServices
      .filter((s) => s[arch])
      .map((s) => s.treatmentId);
    if (new Set(treatments).size !== treatments.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'This treatment is already planned for that arch.',
      });
    }
  }
}

export const treatmentPlanSchema = plan.superRefine(validatePlan);

export const medicalCheckupSchema = medicalDataSchema
  .merge(oralCheckSchema)
  .extend({
    reservationId: id,
    // Reject a stale editor, including two concurrent first saves.
    expectedUpdatedAt: z.date().nullable(),
    medicalServices: z.array(medicalService.and(agreement)).max(32),
    cosmeticServices: z.array(cosmeticService.and(agreement)).max(100),
  })
  .superRefine(validatePlan);

export type MedicalCheckupInput = z.infer<typeof medicalCheckupSchema>;

// Preserve unfinished, untrimmed input. Only Done applies medicalCheckupSchema.
const draftText = z.string().max(1000);
const draftPressure = z.string().regex(/^\d{0,3}$/);
const draftDecision = {
  approved: z.boolean().optional(),
  unapprovedReason: draftText,
};
const toothEdit = medicalService.extend({
  toothConditionId: z.string().max(255),
  treatmentId: z.string().max(255),
  note: draftText,
});

export const checkupProgressSchema = z.object({
  page: z.number().int().min(0).max(5),
  fields: medicalDataSchema.extend({
    bloodPressureMm: draftPressure,
    bloodPressureHg: draftPressure,
    otherSickness: z.string().max(150).optional(),
    otherAllergy: z.string().max(150).optional(),
    occlusi: oralCheckSchema.shape.occlusi.or(z.literal('')),
    torusPalatinus: oralCheckSchema.shape.torusPalatinus.or(z.literal('')),
    torusMandibularis: side.or(z.literal('')),
    palatum: side.or(z.literal('')),
    hasDiastema: z.boolean().optional(),
    hasAnomaly: z.boolean().optional(),
    diastema: draftText,
    anomalous: draftText,
    othersNotListed: draftText,
    toothEdits: z.array(toothEdit).max(32).optional(),
    medicalServices: z
      .array(
        toothEdit.extend({
          ...draftDecision,
          recommended: z.boolean().optional(),
        }),
      )
      .max(32),
    cosmeticServices: z
      .array(
        z.object({
          ...draftDecision,
          rowId: id.max(255),
          treatmentId: z.string().max(255),
          condition: draftText,
          maxilla: z.boolean(),
          mandible: z.boolean(),
        }),
      )
      .max(100),
  }),
});

export const saveCheckupDraftSchema = z.object({
  reservationId: id,
  expectedUpdatedAt: z.date().nullable(),
  progress: checkupProgressSchema,
});

export type CheckupProgress = z.infer<typeof checkupProgressSchema>;
export type SaveCheckupDraftInput = z.infer<typeof saveCheckupDraftSchema>;
