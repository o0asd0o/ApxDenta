import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals/',
)({
  validateSearch: z.object({
    tab: z.enum(['inventory', 'peripheral-sets']).optional().catch(undefined),
  }),
});
