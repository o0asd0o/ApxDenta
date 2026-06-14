import { z } from 'zod';
import {
  peripheralProductCreateSchema,
  peripheralProductUpdateSchema,
} from '@repo/schemas';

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
    sku: z.string().trim().min(1, 'SKU is required'),
    barcode: z.string().trim().max(128).optional(),
    weight: z
      .number({ invalid_type_error: 'Weight must be a number' })
      .nonnegative('Weight must be 0 or greater'),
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
    vendorId: z
      .string()
      .trim()
      .uuid('Vendor ID must be a valid UUID'),
    roomId: z
      .string()
      .trim()
      .uuid('Room ID must be a valid UUID'),
    staffId: z
      .string()
      .trim()
      .uuid('Staff ID must be a valid UUID'),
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

    // Quantity must be at least the number of units already assigned to a
    // PeripheralSet — orphaning an assigned unit is not allowed. The
    // server enforces the same rule for both create and update paths.
    const assignedCount = data.units.filter(
      (u) => typeof u.peripheralSetId === 'string' && u.peripheralSetId.length > 0,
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

/** Input type for the create form (matches the form's defaultValues shape). */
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

/**
 * Narrow helper so callers do not have to import the underlying schema
 * every time. The shape mirrors what the server expects at the create
 * boundary.
 */
export type PeripheralProductCreatePayload = z.infer<
  typeof peripheralProductCreateSchema
>;

/**
 * The update schema allows partial fields, so we keep the original type
 * alias around for callers that want to compose an update payload.
 */
export type PeripheralProductUpdatePayload = z.infer<
  typeof peripheralProductUpdateSchema
>;
