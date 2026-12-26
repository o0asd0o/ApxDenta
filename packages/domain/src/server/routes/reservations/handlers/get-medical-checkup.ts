import type { RecordProgress } from '@repo/schemas';
import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import { sanitizeRecord } from '@/server/common/clinical-record';
import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import {
  getCheckupContext,
  getCheckupDraft,
  getRecordDraft,
} from './db-operations/queries/get-medical-checkup.query';

const inputSchema = z.object({ reservationId: z.string().min(1) });

type Params = HandlerType<z.infer<typeof inputSchema>>;

const sanitizeRecordProgress = (
  progress: RecordProgress | undefined,
  canViewPrices: boolean,
): RecordProgress | undefined => {
  if (!progress || canViewPrices) return progress;

  return {
    ...progress,
    summary: progress.summary.map(({ price: _price, ...row }) => row),
  };
};

const handler = async ({ ctx, input }: Params) => {
  if (!ctx.organizationId || !ctx.session)
    throw errors.unauthorized('Missing organization context');

  const viewer = await getViewer(ctx);
  const canViewPrices = viewer.permissions.billing;
  const canEditClinical = viewer.permissions.clinicalRecords;

  const data = await getCheckupContext(
    ctx.db,
    viewer.organizationId,
    input.reservationId,
    false,
    canViewPrices,
  );

  const active =
    data.reservation.status === 'PENDING' ||
    data.reservation.status === 'ENCOUNTER';

  const [progress, rawRecordProgress] = await Promise.all([
    canEditClinical && data.editable
      ? getCheckupDraft(
          ctx.db,
          viewer.organizationId,
          input.reservationId,
          viewer.userId,
        )
      : undefined,
    canEditClinical && active && data.current
      ? getRecordDraft(
          ctx.db,
          viewer.organizationId,
          data.current.id,
          viewer.userId,
        )
      : undefined,
  ]);

  const billingAccess = canViewPrices
    ? { canCreate: true, canUpdate: true }
    : null;

  const bills = canViewPrices ? data.bills : [];

  const current = data.current
    ? {
        ...data.current,
        record: sanitizeRecord(data.current.record, canViewPrices),
      }
    : undefined;

  const recordProgress = sanitizeRecordProgress(
    rawRecordProgress,
    canViewPrices,
  );

  return {
    status: 'SUCCESS' as const,
    data: {
      ...data,
      current,
      editable: canEditClinical && data.editable,
      bills,
      progress,
      recordProgress,
      billingAccess,
      canViewPrices,
      canEditClinical,
    },
    count: 1,
    endCursor: null,
  };
};

export { handler, inputSchema };
