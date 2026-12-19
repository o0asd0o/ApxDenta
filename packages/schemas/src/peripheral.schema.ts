import { z } from 'zod';

// ----------------------------------------------------------------
// PeripheralUnit schemas
// ----------------------------------------------------------------

export const peripheralUnitIdentifierSchema = z
  .string()
  .trim()
  .min(1, 'Identifier is required')
  .max(64, 'Identifier must be at most 64 characters')
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    'Identifier must contain only alphanumeric characters, hyphens, and underscores',
  );

export const peripheralUnitLifecycleStatusSchema = z.enum([
  'DRAFT',
  'ACTIVE',
  'ARCHIVED',
]);

export const peripheralUnitInputSchema = z.object({
  /**
   * Optional primary key. When present (edit path) the unit is upserted
   * by id; the server preserves the original row, identifier, and any
   * other fields the form does not surface. When absent (create path)
   * the server inserts a new unit row with a generated id.
   *
   * A non-empty value must be a UUID; an empty string is treated as
   * "no id" by the create path so the routed create form can submit
   * the same array shape as the routed edit form.
   */
  id: z.string().uuid({ message: 'Unit ID must be a valid UUID' }).optional(),
  identifier: peripheralUnitIdentifierSchema,
  serialNumber: z.string().trim().optional(),
  barcode: z.string().trim().optional(),
  lifecycleStatus: peripheralUnitLifecycleStatusSchema
    .optional()
    .default('DRAFT'),
  /**
   * Optional assignment to a PeripheralSet id. When set, the create/update
   * command validates the set is active and org-scoped before persisting
   * the assignment. Falsy values (empty string, null, undefined) leave
   * the unit unassigned.
   */
  peripheralSetId: z
    .string()
    .uuid({ message: 'PeripheralSet ID must be a valid UUID' })
    .optional()
    .nullable(),
});

// ----------------------------------------------------------------
// PeripheralProduct schemas
// ----------------------------------------------------------------

const productDetails = {
  series: z.string().trim().max(128).nullish(),
  description: z.string().trim().max(500).nullish(),
  tags: z.string().trim().max(256).nullish(),
  attachmentId: z.string().uuid().nullish(),
};

export const peripheralProductCreateSchema = z
  .object({
    ...productDetails,
    name: z.string().min(1, 'Name is required'),
    category: z.string().min(1, 'Category is required'),
    sku: z.string().min(1, 'SKU is required'),
    barcode: z.string().optional(),
    weight: z.number().nonnegative('Weight must be a non-negative number'),
    purchaseDate: z.string().or(z.date()),
    invoiceNumber: z.string().optional(),
    price: z.number().nonnegative('Price must be a non-negative number'),
    quantity: z.number().int().min(1, 'Quantity must be at least 1'),
    vendorId: z.string().uuid({ message: 'Vendor ID must be a valid UUID' }),
    roomId: z
      .string()
      .uuid({ message: 'Room ID must be a valid UUID' })
      .optional(),
    staffId: z
      .string()
      .uuid({ message: 'Staff ID must be a valid UUID' })
      .optional(),
    fileId: z
      .string()
      .uuid({ message: 'File ID must be a valid UUID' })
      .optional(),
    units: z.array(peripheralUnitInputSchema).default([]),
  })
  .superRefine((data, ctx) => {
    const identifiers = data.units.map((u) => u.identifier);
    const seen = new Set<string>();
    for (const id of identifiers) {
      if (seen.has(id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate unit identifier: ${id}`,
          path: ['units'],
        });
        break;
      }
      seen.add(id);
    }
  });

export const peripheralProductUpdateSchema = z
  .object({
    ...productDetails,
    name: z.string().min(1, 'Name is required').optional(),
    category: z.string().min(1, 'Category is required').optional(),
    sku: z.string().min(1, 'SKU is required').optional(),
    barcode: z.string().optional().nullable(),
    weight: z
      .number()
      .nonnegative('Weight must be a non-negative number')
      .optional(),
    purchaseDate: z.string().or(z.date()).optional(),
    invoiceNumber: z.string().optional().nullable(),
    price: z
      .number()
      .nonnegative('Price must be a non-negative number')
      .optional(),
    quantity: z.number().int().min(1, 'Quantity must be at least 1').optional(),
    vendorId: z
      .string()
      .uuid({ message: 'Vendor ID must be a valid UUID' })
      .optional(),
    roomId: z
      .string()
      .uuid({ message: 'Room ID must be a valid UUID' })
      .optional(),
    staffId: z
      .string()
      .uuid({ message: 'Staff ID must be a valid UUID' })
      .optional(),
    fileId: z
      .string()
      .uuid({ message: 'File ID must be a valid UUID' })
      .optional()
      .nullable(),
    units: z.array(peripheralUnitInputSchema).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.units && data.units.length > 0) {
      const identifiers = data.units.map((u) => u.identifier);
      const seen = new Set<string>();
      for (const id of identifiers) {
        if (seen.has(id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Duplicate unit identifier: ${id}`,
            path: ['units'],
          });
          break;
        }
        seen.add(id);
      }
    }
  });

export const peripheralProductFiltersSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  statusIn: z.array(peripheralUnitLifecycleStatusSchema).optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
  orderBy: z
    .object({
      field: z.enum([
        'name',
        'category',
        'assignTo',
        'status',
        'assetValue',
        'createdAt',
        'updatedAt',
      ]),
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
});

export const peripheralProductArchiveSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
});

export const peripheralProductArchiveManySchema = z.object({
  ids: z
    .array(z.string().uuid({ message: 'Each ID must be a valid UUID' }))
    .min(1, 'At least one ID is required'),
});

// ----------------------------------------------------------------
// PeripheralUnit archive schemas
// ----------------------------------------------------------------

export const peripheralUnitArchiveSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
});

export const peripheralUnitArchiveManySchema = z.object({
  ids: z
    .array(z.string().uuid({ message: 'Each ID must be a valid UUID' }))
    .min(1, 'At least one ID is required'),
});

// ----------------------------------------------------------------
// PeripheralUnit assignment schemas
// ----------------------------------------------------------------

export const peripheralUnitAssignmentSchema = z.object({
  unitId: z.string().uuid({ message: 'Unit ID must be a valid UUID' }),
  peripheralSetId: z
    .string()
    .uuid({ message: 'PeripheralSet ID must be a valid UUID' }),
});

export const peripheralUnitUnassignmentSchema = z.object({
  unitId: z.string().uuid({ message: 'Unit ID must be a valid UUID' }),
});

// ----------------------------------------------------------------
// PeripheralSet schemas
// ----------------------------------------------------------------

export const peripheralSetCreateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  description: z.string().trim().optional(),
  unitIds: z
    .array(z.string().uuid({ message: 'Each unit ID must be a valid UUID' }))
    .default([]),
});

export const peripheralSetUpdateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').optional(),
  description: z.string().trim().optional().nullable(),
  unitIds: z
    .array(z.string().uuid({ message: 'Each unit ID must be a valid UUID' }))
    .optional(),
});

export const peripheralSetFiltersSchema = z.object({
  hasUnits: z.boolean().optional(),
  search: z.string().optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
  orderBy: z
    .object({
      field: z.enum(['name', 'createdAt', 'updatedAt']),
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
});

export const peripheralSetArchiveSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
});

export const peripheralSetArchiveManySchema = z.object({
  ids: z
    .array(z.string().uuid({ message: 'Each ID must be a valid UUID' }))
    .min(1, 'At least one ID is required'),
});

// ----------------------------------------------------------------
// Inferred types
// ----------------------------------------------------------------

export type PeripheralUnitIdentifier = z.infer<
  typeof peripheralUnitIdentifierSchema
>;
export type PeripheralUnitLifecycleStatus = z.infer<
  typeof peripheralUnitLifecycleStatusSchema
>;
export type PeripheralUnitInput = z.infer<typeof peripheralUnitInputSchema>;
export type PeripheralProductCreate = z.infer<
  typeof peripheralProductCreateSchema
>;
export type PeripheralProductUpdate = z.infer<
  typeof peripheralProductUpdateSchema
>;
export type PeripheralProductFilters = z.infer<
  typeof peripheralProductFiltersSchema
>;
export type PeripheralProductArchive = z.infer<
  typeof peripheralProductArchiveSchema
>;
export type PeripheralProductArchiveMany = z.infer<
  typeof peripheralProductArchiveManySchema
>;
export type PeripheralUnitArchive = z.infer<typeof peripheralUnitArchiveSchema>;
export type PeripheralUnitArchiveMany = z.infer<
  typeof peripheralUnitArchiveManySchema
>;
export type PeripheralUnitAssignment = z.infer<
  typeof peripheralUnitAssignmentSchema
>;
export type PeripheralUnitUnassignment = z.infer<
  typeof peripheralUnitUnassignmentSchema
>;
export type PeripheralSetCreate = z.infer<typeof peripheralSetCreateSchema>;
export type PeripheralSetUpdate = z.infer<typeof peripheralSetUpdateSchema>;
export type PeripheralSetFilters = z.infer<typeof peripheralSetFiltersSchema>;
export type PeripheralSetArchive = z.infer<typeof peripheralSetArchiveSchema>;
export type PeripheralSetArchiveMany = z.infer<
  typeof peripheralSetArchiveManySchema
>;
