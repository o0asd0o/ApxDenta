import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { toast } from 'sonner';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { useRefreshPaymentMethods } from './__common/queries';
import type { AvailableClinicAccount, CashPaymentMethod } from './__types';
import { CashMethodForm } from './components/CashMethodForm';

type Props = {
  cash: CashPaymentMethod;
  availableAccounts: readonly AvailableClinicAccount[];
  onClose: () => void;
};

export const SaveCashMethod: React.FC<Props> = ({
  cash,
  availableAccounts,
  onClose,
}) => {
  const trpc = useTRPC();
  const refresh = useRefreshPaymentMethods();
  const { dismiss, drawerProps } = useSheetDismiss(onClose);

  const updateCash = useMutation(
    trpc.paymentMethods.updateCashPaymentMethod.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Cash settings updated');
        dismiss();
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  return (
    <DialogDrawer
      {...drawerProps}
      rawBody
      busy={updateCash.isPending}
      title="Edit Cash settings"
      contentClassName="bg-white text-[#233248]"
    >
      <CashMethodForm
        cash={cash}
        availableAccounts={availableAccounts}
        busy={updateCash.isPending}
        onClose={dismiss}
        onSave={(values) => updateCash.mutate(values)}
      />
    </DialogDrawer>
  );
};

export default SaveCashMethod;
