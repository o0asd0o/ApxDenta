import { zodResolver } from '@hookform/resolvers/zod';
import { type LoginFormType, loginSchema } from '@repo/schemas';
import { Card, CardContent } from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import type React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ApxDentaIcon } from '@/components/ApxDentaIcon';
import { ApxDentaLogo } from '@/components/ApxDentaLogo';
import { signIn, useSession } from '@/lib/auth-client';
import { patientPortalUrl } from '@/lib/patient-portal';
import { Route } from '@/routes/(auth)/login';

import LoginFormFields from './LoginFormFields';

export const LoginForm: React.FC = () => {
  const navigate = useNavigate();

  const { refetch } = useSession();

  const { redirect } = Route.useSearch();

  const form = useForm<LoginFormType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: import.meta.env.VITE_DEFAULT_USERNAME || '',
      password: import.meta.env.VITE_DEFAULT_PASSWORD || '',
      remember: false,
    },
  });

  const { mutate: loginUser, isPending } = useMutation({
    mutationFn: async (payload: { email: string; password: string }) => {
      const response = await signIn.email(payload);

      if (response.error) {
        throw new Error(response.error.message);
      }

      await refetch();
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    onSuccess: async () => {
      setTimeout(() => navigate({ to: redirect || '/dashboard' }), 100);
    },
  });

  const { mutate: loginSocial, isPending: isPendingSocial } = useMutation({
    mutationFn: async () => {
      let callbackUrl: undefined | string;

      if (redirect) {
        callbackUrl = `${import.meta.env.VITE_PUBLIC_WEB_URL}${redirect}`;
      }

      const response = await signIn.social({
        provider: 'google',
        callbackURL:
          callbackUrl || `${import.meta.env.VITE_PUBLIC_WEB_URL}/dashboard`,
        errorCallbackURL: '/auth/error',
      });

      if (response.error) {
        throw new Error(response.error.message);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return (
    <div className="flex min-h-dvh bg-gray-50">
      <div className="hidden lg:flex lg:w-1/2 bg-[url('/images/svg/blurry-gradient.svg')] bg-cover relative overflow-hidden">
        <div className="flex flex-col justify-center px-16 text-white">
          <h2 className="text-sm font-normal mb-4 opacity-90">
            You can easily
          </h2>
          <h1 className="text-4xl font-semibold leading-tight">
            Manage your dental
            <br />
            clinic with complete
            <br />
            efficiency
          </h1>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 lg:px-16 py-8 overflow-y-auto">
        <div className="max-w-md w-full mx-auto">
          <div className="flex items-center justify-center mb-8 lg:hidden">
            <ApxDentaLogo iconClassName="size-8" textClassName="text-xl" />
          </div>

          <div className="hidden lg:block mb-8">
            <ApxDentaIcon className="size-8" />
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Login to your account
            </h1>
            <p className="text-gray-600 text-sm">
              Manage patients, appointments, and treatments seamlessly -
              streamline your dental clinic operations in one unified platform.
            </p>
          </div>

          <Card className="border-0 shadow-none p-0 bg-[--card]">
            <CardContent className="p-0">
              <LoginFormFields
                form={form}
                isPending={isPending}
                isPendingSocial={isPendingSocial}
                onLogin={(values) =>
                  loginUser({
                    email: values.email,
                    password: values.password,
                  })
                }
                onSocialLogin={() => loginSocial()}
              />
            </CardContent>
          </Card>
          <div className="mt-5 text-center text-sm">
            Here for a visit?{' '}
            <a className="text-primary font-semibold" href={patientPortalUrl}>
              Patient portal
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
