import { createFileRoute } from '@tanstack/react-router';
import z from 'zod';

import RegistrationForm from '@/features/auth/RegistrationForm';

export const Route = createFileRoute('/(auth)/register')({
  validateSearch: z.object({
    staffId: z.string().optional().catch(''),
    invitationId: z.string().optional().catch(''),
  }),
  component: RegistrationForm,
});
