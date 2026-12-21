import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { useRefreshPaymentMethods } from './__common/queries';
import type { BankAccountPaymentMethod } from './__types';
import { DeleteBankAccountDialog } from './components/DeleteBankAccountDialog';

type Props = {
  account: BankAccountPaymentMethod;
  onClose: () => void;
};

export const DeleteBankAccount: React.FC<Props> = ({ account, onClose }) => {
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
};

export default DeleteBankAccount;
