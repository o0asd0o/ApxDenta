import type {
  peripheralProductCreateSchema,
  peripheralProductUpdateSchema,
} from '@repo/schemas';
import { z } from 'zod';

export const PERIPHERAL_PRODUCT_FORM_UNIQUE_MAX = 64;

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
  id: z.string().trim().optional().default(''),
  identifier: identifierSchema,
  serialNumber: z.string().trim().max(128).optional().default(''),
  barcode: z.string().trim().max(128).optional().default(''),
  peripheralSetId: z.string().trim().optional().default(''),
});

export const peripheralProductFormSchema = z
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
    description: z.string().max(100).optional().default(''),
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
    vendorId: z.string().trim().uuid('Vendor ID must be a valid UUID'),
    roomId: z.string().trim().uuid('Room ID must be a valid UUID'),
    staffId: z.string().trim().uuid('Staff ID must be a valid UUID'),
    vendorName: z.string().trim().max(128).optional().default(''),
    tags: z.string().trim().max(256).optional().default(''),
    status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).default('DRAFT'),
    assignTo: z.string().trim().max(128).optional().default(''),
    fileId: z.string().trim().optional(),
    units: z
      .array(peripheralProductFormUnitSchema)
      .min(1, 'At least one unit is required'),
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

export const peripheralProductEditFormSchema = peripheralProductFormSchema;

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
