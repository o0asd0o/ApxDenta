import { failure } from '@repo/browser/portal';
import { Button } from '@repo/ui/components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type React from 'react';
import { toast } from 'sonner';

import { invalidatePatientsList } from '@/features/patients/__common/queries';
import type { Patient } from '@/features/patients/view/__types';
import { useViewer } from '@/hooks/use-viewer';
import { useTRPC } from '@/lib/trpc';

type Props = { patient: Patient };

const PortalAccessButton: React.FC<Props> = ({ patient }) => {
  const viewer = useViewer();
  const trpc = useTRPC();
  const client = useQueryClient();

  const send = useMutation(
    trpc.portal.invite.mutationOptions({
      onError: failure,
      onSuccess: async (_, input) => {
        await invalidatePatientsList(client, trpc);
        toast.success(
          input.revoke ? 'Portal access revoked' : 'Patient invitation sent',
        );
      },
    }),
  );

  if (!viewer?.permissions.billing || patient.status === 'INACTIVE')
    return null;

  function update(revoke: boolean) {
    if (
      window.confirm(
        (revoke
          ? 'Revoke portal access for '
          : 'Send a patient portal invitation to ') +
          patient.email +
          '?',
      )
    )
      send.mutate({ patientId: patient.id, revoke });
  }

  return (
    <>
      <Button
        variant="outline"
        disabled={send.isPending}
        onClick={() => update(false)}
      >
        {patient.portalEnabled ? 'Resend portal invite' : 'Invite to portal'}
      </Button>
      {patient.portalEnabled && (
        <Button
          variant="outline"
          disabled={send.isPending}
          onClick={() => update(true)}
        >
          Revoke access
        </Button>
      )}
    </>
  );
};

export default PortalAccessButton;
