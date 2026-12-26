import { createFileRoute } from '@tanstack/react-router';
import z from 'zod';

import { verifyEmailToken } from '@/features/auth/__verify-email-helpers';
import VeifyEmailPending from '@/features/auth/VeifyEmailPending';
import VerifyEmailPage from '@/features/auth/VerifyEmail';
import VerifyEmailError from '@/features/auth/VerifyEmailError';

const verifyEmailSearchSchema = z.object({
  token: z.string().optional().catch(undefined),
});

export const Route = createFileRoute('/(auth)/verify-email')({
  validateSearch: verifyEmailSearchSchema,
  loaderDeps: ({ search: { token } }) => ({ token }),
  loader: async ({ deps }) => verifyEmailToken(deps.token),
  pendingComponent: VeifyEmailPending,
  errorComponent: VerifyEmailError,
  component: VerifyEmailPage,
});
