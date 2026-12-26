import {
  additionalDaysOffSchema,
  assignedServicesSchema,
  dayOffsSchema,
  staffInfoSchema,
  workingHoursSchema,
} from '@repo/schemas';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { sendStaffConfirmationEmail } from './__helpers';
import { StaffDbAfterSaveActions } from './db-operations/_shared/StaffAfterSaveActions.class';
import { saveStaff } from './db-operations/commands/save-staff.command';
import { getOrganizationById } from './db-operations/queries/get-organization.query';

const common = z.object({
  staffInfo: staffInfoSchema.omit({ file: true, specialistId: true }).extend({
    file: z.object({ id: z.string() }).optional(),
    specialistId: z.string().optional(),
  }),
  extraDayOffs: additionalDaysOffSchema.optional(),
  workingHours: workingHoursSchema,
});

const inputSchema = z.discriminatedUnion('type', [
  common.extend({
    type: z.literal('DOCTOR'),
    assignedServices: assignedServicesSchema,
    dayOffs: dayOffsSchema,
  }),
  common.extend({
    type: z.literal('STAFF'),
    assignedServices: z
      .object({
        cosmeticServices: z.array(z.string()).default([]),
        treatmentService: z.array(z.string()).default([]),
      })
      .optional()
      .default({ cosmeticServices: [], treatmentService: [] }),
    dayOffs: z
      .object({
        dayOffs: z.array(z.string()).default([]),
        extraDaysCount: z.number().default(0).optional(),
      })
      .optional()
      .default({ dayOffs: [] }),
  }),
]);

export type CreateStaffParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: CreateStaffParams) => {
  let dayOffs = input.dayOffs.dayOffs.slice(0);

  try {
    const [returnedStaff, staffInvite] = await ctx.db
      .transaction()
      .execute(async (transaction) => {
        const staff = await saveStaff(
          transaction,
          input,
          ctx.organizationId as string,
        );

        const staffDbAfterCreate = new StaffDbAfterSaveActions(
          transaction,
          staff.id,
        );

        if ((input.extraDayOffs || []).length > 0) {
          const extraDayOffs = await staffDbAfterCreate.saveStaffExtraDayOffs(
            input.extraDayOffs,
          );

          dayOffs = dayOffs.concat(extraDayOffs.map((dayOff) => dayOff.id));
        }

        const [invite] = await Promise.all([
          staffDbAfterCreate.createInvitation({ input, ctx }),
          staffDbAfterCreate.saveStaffAssignedServices(input.assignedServices),
          staffDbAfterCreate.saveStaffWorkSchedules(input.workingHours),
          staffDbAfterCreate.saveStaffDayOffs(dayOffs),
        ]);

        return [staff, invite];
      });

    const org = await getOrganizationById(ctx.db, ctx.organizationId as string);

    await sendStaffConfirmationEmail({
      staff: returnedStaff,
      invitation: staffInvite,
      organization: org,
      user: ctx.session?.user,
    });
  } catch (error) {
    console.error('Error creating staff:', error);
    throw errors.serverError();
  }
};

export { handler, inputSchema };
