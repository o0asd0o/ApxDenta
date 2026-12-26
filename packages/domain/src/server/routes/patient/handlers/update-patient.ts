import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { updatePatient } from './db-operations/commands/update-patient.command';

const inputSchema = z.object({
  patientId: z.string(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email().optional(),
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
  age: z.number().optional(),
  gender: z.enum(['MALE', 'FEMALE']).optional(),
  avatarId: z.string().optional().nullable(),
  dentalCareStart: z
    .enum(['TEENAGER', 'ABOUT_20', 'ABOUT_30', 'AFTER_30'])
    .optional(),
  lastDentalVisit: z
    .enum([
      'LESS_THAN_3_MONTHS',
      'LESS_THAN_6_MONTHS',
      'A_YEAR_AGO',
      'DONT_REMEMBER',
    ])
    .optional(),
  oralHygieneDuration: z
    .enum([
      'AROUND_1_MINUTE',
      'ABOUNT_2_MINUTES',
      'MORE_THAN_2_MINUTES',
      'I_DONT_KNOW',
    ])
    .optional(),
  washTeethFrequency: z
    .enum(['NEVER', 'ONCE', 'TWICE', 'THRICE', 'MORE_THAN_THRICE'])
    .optional(),
  changeToothBrushFrequency: z
    .enum(['EVERY_3_MONTHS', 'EVERY_6_MONTHS', 'EVERY_YEAR', 'AS_OCCUR'])
    .optional(),
  usingDentalFloss: z.boolean().optional(),
  usingMouthWash: z.boolean().optional(),
  status: z.enum(['NEW', 'ACTIVE', 'INACTIVE']).optional(),
  lat: z.number().nullable().optional(),
  long: z.number().nullable().optional(),
});

export type UpdatePatientParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: UpdatePatientParams) => {
  const viewer = await getViewer(ctx);
  const { patientId, ...updateData } = input;

  const updated = await updatePatient(
    ctx.db,
    viewer.organizationId,
    patientId,
    updateData,
  ).catch((error) => {
    console.error('Error updating patient information:', error);
    throw errors.serverError();
  });

  if (!updated) throw errors.notFound('Patient');

  return { status: 'SUCCESS' as const, data: null };
};

export { handler, inputSchema };
