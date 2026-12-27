import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import Portal from '@/features/portal/Portal';

export const Route = createFileRoute('/portal/$page')({
  validateSearch: z.object({
    visit: z.union([z.string(), z.number()]).optional(),
  }),
  component: Portal,
});
