import { useTRPC } from '@/lib/trpc';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRefreshPaymentMethods } from './__common/queries';
import type {
  AvailableClinicAccount,
  BankAccountPaymentMethod,
} from './__types';
import { BankAccountForm } from './components/BankAccountForm';
import { PaymentMethodSheet } from './components/PaymentMethodSheet';

type Props = {
  account?: BankAccountPaymentMethod;
  availableAccounts: readonly AvailableClinicAccount[];
  onClose: () => void;
};

export function SaveBankAccount({
  account,
  availableAccounts,
  onClose,
}: Props) {
  const trpc = useTRPC();
  const refresh = useRefreshPaymentMethods();

  const mutationOptions = {
    onSuccess: async () => {
      await refresh();
      toast.success(account ? 'Bank account updated' : 'Bank account added');
      onClose();
    },
    onError: (error: { message: string }) => {
      toast.error(error.message);
    },
  };

  const create = useMutation(
    trpc.paymentMethods.createBankAccount.mutationOptions(mutationOptions),
  );
  const update = useMutation(
    trpc.paymentMethods.updateBankAccount.mutationOptions(mutationOptions),
  );
  const busy = create.isPending || update.isPending;

  return (
    <PaymentMethodSheet
      title={account ? 'Edit bank account' : 'Add bank account'}
      onClose={onClose}
      busy={busy}
    >
      <BankAccountForm
        account={account}
        availableAccounts={availableAccounts}
        busy={busy}
        onClose={onClose}
        onSave={(values) =>
          account
            ? update.mutate({ ...values, id: account.id })
            : create.mutate(values)
        }
      />
    </PaymentMethodSheet>
  );
}
