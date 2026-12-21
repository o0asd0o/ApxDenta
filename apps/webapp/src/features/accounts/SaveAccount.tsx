import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { toast } from 'sonner';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { useRefreshAccounts } from './__common/queries';
import type { Account } from './__types';
import { AccountForm } from './components/AccountForm';

type Props = {
  account?: Account;
  onClose: () => void;
};

export const SaveAccount: React.FC<Props> = ({ account, onClose }) => {
  const trpc = useTRPC();
  const refresh = useRefreshAccounts();
  const { dismiss, drawerProps } = useSheetDismiss(onClose);

  const options = {
    onSuccess: async () => {
      await refresh();
      toast.success(account ? 'Account updated' : 'Account created');
      dismiss();
    },
    onError: (error: { message: string }) => {
      toast.error(error.message);
    },
  };

  const create = useMutation(trpc.assets.createAsset.mutationOptions(options));
  const update = useMutation(trpc.assets.updateAsset.mutationOptions(options));
  const busy = create.isPending || update.isPending;

  return (
    <DialogDrawer
      {...drawerProps}
      rawBody
      busy={busy}
      title={account ? 'Edit account' : 'Add new account'}
      contentClassName="bg-white text-[#233248]"
    >
      <AccountForm
        account={account}
        busy={busy}
        onClose={dismiss}
        onSave={(details, openingAmount) =>
          account
            ? update.mutate({ ...details, id: account.id })
            : create.mutate({ ...details, openingAmount })
        }
      />
    </DialogDrawer>
  );
};

export default SaveAccount;
