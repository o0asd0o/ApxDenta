import type {
  peripheralProductCreateSchema,
  peripheralProductUpdateSchema,
} from '@repo/schemas';
import { z } from 'zod';

export const PERIPHERAL_PRODUCT_FORM_UNIQUE_MAX = 64;
export const PERIPHERAL_TAGS_MAX = 256;

const identifierSchema = z
  .string()
  .trim()
  .min(1, 'Identifier is required')
  .max(
    PERIPHERAL_PRODUCT_FORM_UNIQUE_MAX,
    `Identifier must be at most ${PERIPHERAL_PRODUCT_FORM_UNIQUE_MAX} characters`,
  )
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    'Identifier must contain only letters, numbers, hyphens, and underscores',
  );

export const peripheralProductFormUnitSchema = z.object({
  lifecycleStatus: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).optional(),
  id: z.string().trim().optional().default(''),
  identifier: identifierSchema,
  serialNumber: z.string().trim().max(128).optional().default(''),
  barcode: z.string().trim().max(128).optional().default(''),
  peripheralSetId: z.string().trim().optional().default(''),
});

export const addUnitFormSchema = (reserved: ReadonlySet<string>) =>
  z.object({
    units: z.tuple([
      peripheralProductFormUnitSchema.refine(
        (unit) => !reserved.has(unit.identifier.toLowerCase()),
        {
          path: ['identifier'],
          message: 'This identifier is already in use. Choose another.',
        },
      ),
    ]),
  });

const makeProductFormSchema = (minimumUnits: number) =>
  z
    .object({
      name: z.string().trim().min(1, 'Name is required'),
      category: z.enum([
        'MAIN_EQUIPMENT',
        'SUPPORT_EQUIPMENT',
        'DIAGNOSTIC_EQUIPMENT',
      ]),
      series: z.string().trim().max(128).optional().default(''),
      sku: z.string().trim().min(1, 'SKU is required'),
      barcode: z.string().trim().max(128).optional(),
      weight: z
        .number({ invalid_type_error: 'Weight must be a number' })
        .nonnegative('Weight must be 0 or greater'),
      description: z.string().max(500).optional().default(''),
      purchaseDate: z
        .string()
        .min(1, 'Purchase date is required')
        .refine(
          (value) => !Number.isNaN(new Date(value).getTime()),
          'Purchase date is invalid',
        ),
      invoiceNumber: z.string().trim().max(128).optional(),
      price: z
        .number({ invalid_type_error: 'Price must be a number' })
        .nonnegative('Price must be 0 or greater'),
      quantity: z
        .number({ invalid_type_error: 'Quantity must be a number' })
        .int('Quantity must be a whole number')
        .min(1, 'Quantity must be at least 1'),
      vendorId: z.string().trim().uuid('Select a vendor'),
      tags: z.string().trim().max(PERIPHERAL_TAGS_MAX).optional().default(''),
      status: z.enum(['DRAFT', 'ACTIVE']).optional(),
      attachmentId: z.string().uuid().nullish(),
      fileId: z.string().trim().optional(),
      units: z
        .array(peripheralProductFormUnitSchema)
        .min(minimumUnits, 'At least one unit is required'),
    })
    .superRefine((data, ctx) => {
      const seen = new Set<string>();
      data.units.forEach((unit, index) => {
        const key = unit.identifier.toLowerCase();
        if (seen.has(key)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Duplicate identifier "${unit.identifier}"`,
            path: ['units', index, 'identifier'],
          });
        } else {
          seen.add(key);
        }
      });

      const assignedCount = data.units.filter(
        (u) =>
          typeof u.peripheralSetId === 'string' && u.peripheralSetId.length > 0,
      ).length;
      if (assignedCount > 0 && data.quantity < assignedCount) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Quantity cannot drop below ${assignedCount} — that many unit${assignedCount === 1 ? ' is' : 's are'} already assigned to a PeripheralSet.`,
          path: ['quantity'],
        });
      }
    });

export const peripheralProductFormSchema = makeProductFormSchema(1);
// An existing product may have only archived units. Metadata edits must still work.
export const peripheralProductEditFormSchema = makeProductFormSchema(0);

export type PeripheralProductFormValues = z.input<
  typeof peripheralProductFormSchema
>;
export type PeripheralProductFormValuesOutput = z.output<
  typeof peripheralProductFormSchema
>;
export type PeripheralProductEditFormValues = z.input<
  typeof peripheralProductEditFormSchema
>;
export type PeripheralProductFormUnit = z.input<
  typeof peripheralProductFormUnitSchema
>;

export type PeripheralProductCreatePayload = z.infer<
  typeof peripheralProductCreateSchema
>;

export type PeripheralProductUpdatePayload = z.infer<
  typeof peripheralProductUpdateSchema
>;
