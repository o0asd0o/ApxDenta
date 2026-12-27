import {
  appointmentRequest,
  intakeDetails,
  portalContact,
} from '@repo/schemas';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import { publicProcedure, requirePermission, router } from '@/server/trpc';

import {
  invite,
  sendCode,
  signOut,
  verify,
} from './handlers/db-operations/commands/access.command';
import {
  confirm,
  intake,
} from './handlers/db-operations/commands/intake.command';
import {
  requestVisit,
  reviewRequest,
} from './handlers/db-operations/commands/requests.command';
import { portalIdentity } from './handlers/db-operations/queries/access.query';
import {
  queue,
  submitted,
  pendingCount,
} from './handlers/db-operations/queries/queue.query';
import { catalog, slots } from './handlers/db-operations/queries/slots.query';
import { workspace } from './handlers/db-operations/queries/workspace.query';

const id = z.string().min(1).max(255);
const email = z.string().trim().email().max(254).toLowerCase();

const patient = publicProcedure.use(async ({ ctx, next }) => {
  const identity = await portalIdentity(ctx);

  if (!identity) throw errors.unauthorized();

  return next({
    ctx: {
      scope: {
        db: ctx.db,
        patientId: identity.patientId,
        organizationId: identity.organizationId,
      },
    },
  });
});

const desk = requirePermission('billing');
const clinical = requirePermission('clinicalRecords');

const portal = router({
  requestCode: publicProcedure
    .input(z.object({ email }))
    .mutation(({ ctx, input }) => sendCode(ctx.db, input.email)),
  verify: publicProcedure
    .input(z.object({ email, code: z.string().regex(/^\d{8}$/) }))
    .mutation(({ ctx, input }) => verify(ctx, input.email, input.code)),
  signOut: publicProcedure.mutation(({ ctx }) => signOut(ctx)),
  workspace: publicProcedure.query(async ({ ctx }) => {
    const identity = await portalIdentity(ctx);

    if (!identity) return null;

    return { identity, ...(await workspace({ db: ctx.db, ...identity })) };
  }),
  catalog: patient.query(({ ctx }) =>
    catalog(ctx.db, ctx.scope.organizationId).execute(),
  ),
  slots: patient
    .input(
      z.object({
        treatmentId: id,
        staffId: id.optional(),
        reservationId: id.optional(),
        day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      }),
    )
    .query(async ({ ctx, input }) =>
      (await slots(ctx.scope, input)).map(
        ({ staffId, startTime, endTime }) => ({ staffId, startTime, endTime }),
      ),
    ),
  request: patient
    .input(appointmentRequest)
    .mutation(({ ctx, input }) => requestVisit(ctx.scope, input)),
  confirm: patient
    .input(z.object({ id, start: z.date() }))
    .mutation(({ ctx, input }) => confirm(ctx.scope, input.id, input.start)),
  intake: patient
    .input(
      z.object({
        reservationId: id,
        details: intakeDetails,
        submit: z.boolean(),
      }),
    )
    .mutation(({ ctx, input }) => intake(ctx.scope, input)),
  profile: patient
    .input(portalContact.extend({ reminders: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const { organizationId, patientId } = ctx.scope;
      await ctx.db.transaction().execute(async (db) => {
        await db
          .updateTable('Patient')
          .set({
            phoneNumber: input.phoneNumber,
            address: input.address,
            updatedAt: new Date(),
          })
          .where('id', '=', patientId)
          .where('organizationId', '=', organizationId)
          .execute();
        await db
          .updateTable('PortalAccess')
          .set({ reminders: input.reminders })
          .where('patientId', '=', patientId)
          .where('organizationId', '=', organizationId)
          .execute();
      });
    }),
  read: patient.mutation(async ({ ctx }) => {
    await ctx.db
      .updateTable('PortalAccess')
      .set({ readAt: new Date() })
      .where('patientId', '=', ctx.scope.patientId)
      .where('organizationId', '=', ctx.scope.organizationId)
      .execute();
  }),
  invite: desk
    .input(z.object({ patientId: id, revoke: z.boolean() }))
    .mutation(({ ctx, input }) =>
      invite(
        {
          db: ctx.db,
          patientId: input.patientId,
          organizationId: ctx.viewer.organizationId,
        },
        input.revoke,
      ),
    ),
  pendingCount: requirePermission('clinic').query(({ ctx }) =>
    pendingCount(ctx.db, ctx.viewer),
  ),
  queue: requirePermission('clinic').query(({ ctx }) =>
    queue(ctx.db, ctx.viewer),
  ),
  decide: desk
    .input(z.object({ id, approve: z.boolean() }))
    .mutation(({ ctx, input }) =>
      reviewRequest(ctx.db, ctx.viewer, input.id, input.approve),
    ),
  reviewIntake: clinical
    .input(z.object({ reservationId: id }))
    .mutation(async ({ ctx, input }) => {
      const saved = await ctx.db
        .updateTable('PatientIntake')
        .where('reservationId', '=', input.reservationId)
        .where('organizationId', '=', ctx.viewer.organizationId)
        .where(
          'reservationId',
          'in',
          submitted(ctx.db, ctx.viewer).select('i.reservationId'),
        )
        .where('reviewedAt', 'is', null)
        .set({ reviewedAt: new Date(), reviewedBy: ctx.viewer.userId })
        .returning('reservationId')
        .executeTakeFirst();

      if (!saved) throw errors.notFound('Intake');
    }),
});

export default portal;
