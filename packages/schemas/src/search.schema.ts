import { z } from 'zod';

export const GLOBAL_SEARCH_ENTITY_KINDS = [
  'patient',
  'doctor',
  'staff',
  'bill',
  'reservation',
  'treatment',
  'stock',
  'stockOrder',
  'peripheral',
  'peripheralSet',
  'expense',
  'purchase',
  'vendor',
  'clinicAccount',
  'paymentMethod',
] as const;

export const globalSearchEntityKindSchema = z.enum(GLOBAL_SEARCH_ENTITY_KINDS);

export type GlobalSearchEntityKind = z.infer<
  typeof globalSearchEntityKindSchema
>;

export const globalSearchInputSchema = z.object({
  query: z.string().trim().min(1).max(100),
  limitPerGroup: z.number().int().min(1).max(10).default(5),
});

export type GlobalSearchInput = z.infer<typeof globalSearchInputSchema>;

export const globalSearchHitSchema = z.object({
  id: z.string(),
  kind: globalSearchEntityKindSchema,
  title: z.string(),
  subtitle: z.string(),
  meta: z.string().optional(),
  patientId: z.string().optional(),
  doctorId: z.string().optional(),
});

export type GlobalSearchHit = z.infer<typeof globalSearchHitSchema>;

export const globalSearchGroupSchema = z.object({
  id: z.string(),
  heading: z.string(),
  kind: globalSearchEntityKindSchema,
  items: z.array(globalSearchHitSchema),
});

export type GlobalSearchGroup = z.infer<typeof globalSearchGroupSchema>;
