import { reportTabSchema } from '@repo/schemas';
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import Reports from '@/features/reports/Reports';

const reportsSearchSchema = z.object({
  tab: reportTabSchema.optional().catch(undefined),
});

export const Route = createFileRoute('/_protected/reports')({
  validateSearch: reportsSearchSchema,
  component: Reports,
});
