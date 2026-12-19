import { useTRPC } from '@/lib/trpc';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRefreshPaymentMethods } from './__common/queries';
import type { AvailableClinicAccount, CashPaymentMethod } from './__types';
import { CashMethodForm } from './components/CashMethodForm';
import { PaymentMethodSheet } from './components/PaymentMethodSheet';

type Props = {
  cash: CashPaymentMethod;
  availableAccounts: readonly AvailableClinicAccount[];
  onClose: () => void;
};

export function SaveCashMethod({ cash, availableAccounts, onClose }: Props) {
  const trpc = useTRPC();
  const refresh = useRefreshPaymentMethods();

  const updateCash = useMutation(
    trpc.paymentMethods.updateCashPaymentMethod.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Cash settings updated');
        onClose();
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  return (
    <PaymentMethodSheet
      title="Edit Cash settings"
      onClose={onClose}
      busy={updateCash.isPending}
    >
      <CashMethodForm
        cash={cash}
        availableAccounts={availableAccounts}
        busy={updateCash.isPending}
        onClose={onClose}
        onSave={(values) => updateCash.mutate(values)}
      />
    </PaymentMethodSheet>
  );
}
