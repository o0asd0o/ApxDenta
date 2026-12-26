import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import type { HandlerType } from '@/server/types';

import { getTotalPatients } from './db-operations/queries/get-total-patients.query';

const inputSchema = z.object({
  isActive: z.boolean().optional(),
  scope: z.enum(['mine', 'all']).default('all'),
});

export type GetTotalPatientsProps = HandlerType<z.infer<typeof inputSchema>>;

const handler = async (props: GetTotalPatientsProps) => {
  const viewer = await getViewer(props.ctx);

  if (props.input.scope === 'mine' && !viewer.staffId) {
    return {
      status: 'SUCCESS' as const,
      data: { count: 0 },
    };
  }

  const data = await getTotalPatients({
    ...props,
    organizationId: viewer.organizationId,
    staffId: props.input.scope === 'mine' ? viewer.staffId : null,
  });

  return {
    status: 'SUCCESS' as const,
    data,
  };
};

export { handler, inputSchema };
