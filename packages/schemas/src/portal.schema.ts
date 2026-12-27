import { z } from 'zod';

const id = z.string().min(1).max(255);

export const portalContact = z.object({
  phoneNumber: z
    .string()
    .trim()
    .regex(/^[+\d][\d ()-]{6,23}$/),
  address: z.string().trim().min(3).max(300),
});

export const intakeDetails = z.object({
  age: z.string().max(3),
  allergies: z.string().trim().max(500),
  conditions: z.string().trim().max(500),
  medication: z.string().trim().max(500),
  brushing: z.string().max(60),
  flossing: z.string().max(60),
  concerns: z.string().trim().max(500),
});

export const intakeSubmission = intakeDetails.extend({
  age: z
    .string()
    .regex(/^\d{1,3}$/)
    .refine((value) => Number(value) <= 125),
  allergies: z.string().trim().min(1).max(500),
  conditions: z.string().trim().min(1).max(500),
  medication: z.string().trim().min(1).max(500),
  brushing: z.enum([
    'Less than daily',
    'Once a day',
    'Twice a day',
    'Three or more times a day',
  ]),
  flossing: z.enum(['Daily', 'Sometimes', 'Never']),
});

export const appointmentRequest = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('BOOK'),
    treatmentId: id,
    staffId: id,
    startTime: z.date(),
  }),
  z.object({
    kind: z.literal('MOVE'),
    reservationId: id,
    originalStart: z.date(),
    staffId: id,
    startTime: z.date(),
  }),
  z.object({
    kind: z.literal('CANCEL'),
    reservationId: id,
    originalStart: z.date(),
  }),
]);
