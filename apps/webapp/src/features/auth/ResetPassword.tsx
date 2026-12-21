import { zodResolver } from '@hookform/resolvers/zod';
import { type ResetPasswordFormType, resetPasswordSchema } from '@repo/schemas';
import {
  Button,
  Card,
  CardContent,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import { Link, useRouter } from '@tanstack/react-router';
import type React from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { resetPassword } from '@/lib/auth-client';
import { Route } from '@/routes/(auth)/reset-password';

import ResetPasswordBrandPanel from './ResetPasswordBrandPanel';
import ResetPasswordCompleted from './ResetPasswordCompleted';

export const ResetPasswordForm: React.FC = () => {
  const [isCompleted, setIsCompleted] = useState(false);

  const router = useRouter();
  const { token } = Route.useSearch();

  const form = useForm<ResetPasswordFormType>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onChange',
  });

  const { mutate: handleResetPassword, isPending } = useMutation<
    void,
    Error,
    { password: string; token: string }
  >({
    mutationFn: async ({ password, token }) => {
      await resetPassword({ newPassword: password, token });
    },
    onError: (error) => {
      toast.error(error?.message ?? 'Error resetting password');
    },
    onSuccess: () => {
      setIsCompleted(true);
      toast.success('Password reset successfully!');
      setTimeout(() => router.navigate({ to: '/login' }), 3000);
    },
  });

  const onSubmit = (values: ResetPasswordFormType) => {
    if (!token) {
      toast.error('Invalid or missing reset token');

      return;
    }

    handleResetPassword({ password: values.password.trim(), token });
  };

  if (isCompleted) {
    return <ResetPasswordCompleted />;
  }

  return (
    <div className="flex min-h-dvh bg-gray-50">
      <ResetPasswordBrandPanel />

      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 lg:px-16 py-8 overflow-y-auto">
        <div className="max-w-md w-full mx-auto">
          <div className="flex items-center justify-center mb-8 lg:hidden gap-2">
            <img
              className="w-[40px]"
              src="/images/apxdenta-logo.png"
              alt="ApxDenta Logo"
            />
            <img
              className="w-[140px]"
              src="/images/apx-denta-string-only.png"
              alt="ApxDenta Logo Text"
            />
          </div>

          <div className="hidden lg:block mb-8">
            <img
              className="w-8 h-8"
              src="/images/apxdenta-logo.png"
              alt="ApxDenta Logo"
            />
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Reset Password
            </h1>
            <p className="text-gray-600 text-sm">
              Enter your new password to complete the reset process and regain
              access to your dental clinic management account.
            </p>
          </div>

          <Card className="border-0 shadow-none p-0 bg-[--card]">
            <CardContent className="p-0">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">
                          New Password
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="password"
                            placeholder="Enter new password"
                            className="h-12 border-gray-300 bg-gray-50 focus:bg-white [&>input]:h-full"
                            autoComplete="new-password"
                          />
                        </FormControl>
                        <p className="text-xs text-gray-500">
                          Password must be at least 8 characters long
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">
                          Confirm New Password
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="password"
                            placeholder="Confirm new password"
                            className="h-12 border-gray-300 bg-gray-50 focus:bg-white [&>input]:h-full"
                            autoComplete="new-password"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
                    isLoading={isPending}
                    disabled={!form.formState.isValid || isPending}
                  >
                    Reset Password
                  </Button>

                  <div className="text-center">
                    <span className="text-sm text-gray-600">
                      Remember your password?{' '}
                      <Link
                        to="/login"
                        className="text-blue-600 font-medium hover:text-blue-700"
                      >
                        Sign in here
                      </Link>
                    </span>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export { default as ResetPasswordError } from './ResetPasswordError';

export default ResetPasswordForm;
