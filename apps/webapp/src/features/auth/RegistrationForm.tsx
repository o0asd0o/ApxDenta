import { zodResolver } from '@hookform/resolvers/zod';
import { type RegistrationFormType, registrationSchema } from '@repo/schemas';
import { Card, CardContent } from '@repo/ui/components';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Loader2 } from 'lucide-react';
import type React from 'react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ApxDentaIcon } from '@/components/ApxDentaIcon';
import { ApxDentaLogo } from '@/components/ApxDentaLogo';
import { signUp } from '@/lib/auth-client';
import { useTRPC, useTRPCClient } from '@/lib/trpc';
import { Route } from '@/routes/(auth)/register';

import { resolveInviteErrorState } from './__registration-invite-helpers';
import RegistrationBrandPanel from './RegistrationBrandPanel';
import RegistrationFormFields from './RegistrationFormFields';
import RegistrationInviteStatus from './RegistrationInviteStatus';

const DEFAULT_VALUES: RegistrationFormType = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  passwordConfirmation: '',
};

const RegistrationForm: React.FC = () => {
  const navigate = useNavigate();
  const { staffId, invitationId } = Route.useSearch();
  const trpc = useTRPC();
  const trpcClient = useTRPCClient();

  const normalizedStaffId = staffId?.trim() ?? '';
  const normalizedInvitationId = invitationId?.trim() ?? '';

  const hasAnyInviteParam = Boolean(
    normalizedStaffId || normalizedInvitationId,
  );

  const hasBothInviteParams = Boolean(
    normalizedStaffId && normalizedInvitationId,
  );

  const inviteQuery = useQuery(
    trpc.staffs.getInvitedStaff.queryOptions(
      {
        staffId: normalizedStaffId,
        invitationId: normalizedInvitationId,
      },
      {
        enabled: hasBothInviteParams,
        retry: false,
      },
    ),
  );

  const invitedStaff = inviteQuery.data?.data;

  const form = useForm<RegistrationFormType>({
    resolver: zodResolver(registrationSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (!invitedStaff) {
      return;
    }

    form.reset({
      ...DEFAULT_VALUES,
      firstName: invitedStaff.firstName ?? '',
      lastName: invitedStaff.lastName ?? '',
      email: invitedStaff.email ?? '',
    });
  }, [form, invitedStaff]);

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

      if (hasBothInviteParams) {
        await trpcClient.staffs.tieStaffToAccount.mutate({
          userId: response.data.user.id,
          staffId: normalizedStaffId,
          invitationId: normalizedInvitationId,
        });
      }

      navigate({ to: '/verification-sent', search: { email: values.email } });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Something went wrong');
    },
  });

  const inviteErrorState =
    hasAnyInviteParam && !hasBothInviteParams
      ? 'invalid'
      : hasBothInviteParams && inviteQuery.isError
        ? resolveInviteErrorState(inviteQuery.error)
        : null;

  const isCheckingInvite = hasBothInviteParams && inviteQuery.isPending;

  return (
    <div className="flex min-h-dvh bg-gray-50">
      <RegistrationBrandPanel
        organizationName={invitedStaff?.organizationName}
        isInviteFlow={hasAnyInviteParam}
      />

      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 lg:px-16 py-8 overflow-y-auto">
        <div className="max-w-md w-full mx-auto">
          <div className="flex items-center justify-center mb-8 lg:hidden">
            <ApxDentaLogo iconClassName="size-9" textClassName="text-2xl" />
          </div>

          {!inviteErrorState && (
            <div className="hidden lg:block mb-8">
              <ApxDentaIcon className="size-8" />
            </div>
          )}

          {isCheckingInvite ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Loader2 className="size-8 animate-spin text-blue-600 mb-4" />
              <h1 className="text-lg font-semibold text-gray-900 mb-1">
                Checking your invitation
              </h1>
              <p className="text-sm text-gray-600">
                Please wait while we verify your staff invitation details.
              </p>
            </div>
          ) : inviteErrorState ? (
            <RegistrationInviteStatus state={inviteErrorState} />
          ) : (
            <>
              <div className="mb-8">
                <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                  {invitedStaff
                    ? 'Accept your invitation'
                    : 'Create your account'}
                </h1>
                <p className="text-gray-600 text-sm">
                  {invitedStaff
                    ? `You've been invited to join ${invitedStaff.organizationName}. Set a password to finish setting up your staff account.`
                    : 'Start managing your dental clinic more efficiently - create your account to access comprehensive patient and treatment management tools.'}
                </p>
              </div>

              <Card className="border-0 shadow-none p-0 bg-[--card]">
                <CardContent className="p-0">
                  <RegistrationFormFields
                    form={form}
                    isInvited={Boolean(invitedStaff)}
                    isPending={isPending}
                    onSubmit={(values) => registerAccount(values)}
                  />
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegistrationForm;
