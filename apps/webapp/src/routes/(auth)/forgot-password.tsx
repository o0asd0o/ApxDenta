import { createFileRoute } from '@tanstack/react-router';

import { ForgotPasswordForm } from '@/features/auth/ForgotPassword';

export const Route = createFileRoute('/(auth)/forgot-password')({
  component: ForgotPasswordForm,
});
