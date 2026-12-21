import { createFileRoute } from '@tanstack/react-router';
import z from 'zod';

import {
  ResetPasswordError,
  ResetPasswordForm,
} from '@/features/auth/ResetPassword';

export const Route = createFileRoute('/(auth)/reset-password')({
  validateSearch: z.object({ token: z.string() }),
  errorComponent: ResetPasswordError,
  component: ResetPasswordForm,
});
