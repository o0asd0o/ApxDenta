import { useTRPC } from '@/lib/trpc';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRefreshPaymentMethods } from './__common/queries';
import type { BankAccountPaymentMethod } from './__types';
import { DeleteBankAccountDialog } from './components/DeleteBankAccountDialog';

type Props = {
  account: BankAccountPaymentMethod;
  onClose: () => void;
};

export function DeleteBankAccount({ account, onClose }: Props) {
  const trpc = useTRPC();
  const refresh = useRefreshPaymentMethods();

  const remove = useMutation(
    trpc.paymentMethods.deletePaymentMethod.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Bank account deleted');
        onClose();
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  return (
    <DeleteBankAccountDialog
      account={account}
      busy={remove.isPending}
      onClose={onClose}
      onConfirm={() => remove.mutate({ id: account.id })}
    />
  );
}
