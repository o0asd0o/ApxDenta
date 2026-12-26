import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

type StaffInviteActionTarget = {
  staffId: string;
  name: string;
};

const copyTextToClipboard = async (value: string) => {
  if (!navigator.clipboard?.writeText) {
    throw new Error('Clipboard access is unavailable in this browser.');
  }

  await navigator.clipboard.writeText(value);
};

export const useStaffInviteActions = () => {
  const trpc = useTRPC();

  const [pendingInviteStaffId, setPendingInviteStaffId] = useState<
    string | null
  >(null);

  const resendMutation = useMutation(
    trpc.staffs.resendStaffInvitation.mutationOptions({
      onSettled: () => {
        setPendingInviteStaffId(null);
      },
    }),
  );

  const copyLinkMutation = useMutation(
    trpc.staffs.getStaffInviteLink.mutationOptions({
      onSettled: () => {
        setPendingInviteStaffId(null);
      },
    }),
  );

  const onResendInvitation = ({ staffId, name }: StaffInviteActionTarget) => {
    setPendingInviteStaffId(staffId);

    resendMutation.mutate(
      { staffId },
      {
        onSuccess: () => {
          toast.success(`Invitation resent to ${name}`);
        },
        onError: (error) => {
          toast.error(error.message || 'Failed to resend invitation');
        },
      },
    );
  };

  const onCopyInviteLink = ({ staffId, name }: StaffInviteActionTarget) => {
    setPendingInviteStaffId(staffId);

    copyLinkMutation.mutate(
      { staffId },
      {
        onSuccess: async (result) => {
          try {
            await copyTextToClipboard(result.data.inviteUrl);
            toast.success(`Invite link copied for ${name}`);
          } catch (error) {
            const message =
              error instanceof Error
                ? error.message
                : 'Failed to copy invite link';

            toast.error(message);
          }
        },
        onError: (error) => {
          toast.error(error.message || 'Failed to copy invite link');
        },
      },
    );
  };

  return {
    pendingInviteStaffId,
    onResendInvitation,
    onCopyInviteLink,
  };
};
