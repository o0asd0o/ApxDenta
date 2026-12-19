import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRefreshPaymentMethods } from './__common/queries';
import type {
  AvailableClinicAccount,
  BankAccountPaymentMethod,
} from './__types';
import { BankAccountForm } from './components/BankAccountForm';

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
  const { dismiss, drawerProps } = useSheetDismiss(onClose);

  const mutationOptions = {
    onSuccess: async () => {
      await refresh();
      toast.success(account ? 'Bank account updated' : 'Bank account added');
      dismiss();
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
    <DialogDrawer
      {...drawerProps}
      rawBody
      busy={busy}
      title={account ? 'Edit bank account' : 'Add bank account'}
      contentClassName="bg-white text-[#233248]"
    >
      <BankAccountForm
        account={account}
        availableAccounts={availableAccounts}
        busy={busy}
        onClose={dismiss}
        onSave={(values) =>
          account
            ? update.mutate({ ...values, id: account.id })
            : create.mutate(values)
        }
      />
    </DialogDrawer>
  );
}
