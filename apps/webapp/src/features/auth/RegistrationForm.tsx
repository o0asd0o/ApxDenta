import { zodResolver } from '@hookform/resolvers/zod';
import { type RegistrationFormType, registrationSchema } from '@repo/schemas';
import { Card, CardContent } from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import type React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { signUp } from '@/lib/auth-client';
import { useTRPCClient } from '@/lib/trpc';
import { Route } from '@/routes/(auth)/register';

import RegistrationFormFields from './RegistrationFormFields';

const DEFAULT_VALUES = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  passwordConfirmation: '',
};

export const RegistrationForm: React.FC = () => {
  const navigate = useNavigate();

  const { staffId, invitationId } = Route.useSearch();

  const trpc = useTRPCClient();

  const form = useForm<RegistrationFormType>({
    resolver: zodResolver(registrationSchema),
    defaultValues: async () => {
      if (staffId && invitationId) {
        const staff = await trpc.staffs.getInvitedStaff.query({
          id: staffId as string,
        });

        return {
          ...DEFAULT_VALUES,
          firstName: staff?.data.firstName || '',
          lastName: staff?.data.lastName || '',
          email: staff?.data.email || '',
        };
      }

      return DEFAULT_VALUES;
    },
  });

  const { mutate: registerAccount, isPending } = useMutation({
    mutationFn: async (values: RegistrationFormType) => {
      const response = await signUp.email({
        email: values.email,
        password: values.password,
        name: `${values.firstName} ${values.lastName}`,
        callbackURL: '/verification-sent',
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      if (staffId && invitationId) {
        await trpc.staffs.tieStaffToAccount.mutate({
          userId: response.data.user.id,
          staffId,
          invitationId,
        });
      }

      navigate({ to: '/verification-sent', search: { email: values.email } });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Something went wrong');
    },
  });

  return (
    <div className="flex min-h-dvh bg-gray-50">
      <div className="hidden lg:flex lg:w-1/2 bg-[url('/images/svg/blurry-gradient-2.svg')] bg-cover relative overflow-hidden">
        <div className="flex flex-col justify-center px-16 text-white">
          <h2 className="text-sm font-normal mb-4 opacity-90">
            Join thousands of clinics
          </h2>
          <h1 className="text-4xl font-semibold leading-tight">
            Transform your dental
            <br />
            clinic with modern
            <br />
            technology
          </h1>
        </div>
      </div>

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
              Create your account
            </h1>
            <p className="text-gray-600 text-sm">
              Start managing your dental clinic more efficiently - create your
              account to access comprehensive patient and treatment management
              tools.
            </p>
          </div>

          <Card className="border-0 shadow-none p-0 bg-[--card]">
            <CardContent className="p-0">
              <RegistrationFormFields
                form={form}
                staffId={staffId}
                isPending={isPending}
                onSubmit={(values) => registerAccount(values)}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default RegistrationForm;
