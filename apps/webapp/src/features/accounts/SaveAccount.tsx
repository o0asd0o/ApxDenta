import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useTRPC } from '@/lib/trpc';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRefreshAccounts } from './__common/queries';
import type { Account } from './__types';
import { AccountForm } from './components/AccountForm';

export function SaveAccount({
  account,
  onClose,
}: { account?: Account; onClose: () => void }) {
  const trpc = useTRPC();
  const refresh = useRefreshAccounts();
  const options = {
    onSuccess: async () => {
      await refresh();
      toast.success(account ? 'Account updated' : 'Account created');
      onClose();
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
      open
      rawBody
      busy={busy}
      setOpen={(next) => {
        if (!next) onClose();
      }}
      title={account ? 'Edit account' : 'Add new account'}
      contentClassName="bg-white text-[#233248]"
    >
      <AccountForm
        account={account}
        busy={busy}
        onClose={onClose}
        onSave={(details, openingAmount) =>
          account
            ? update.mutate({ ...details, id: account.id })
            : create.mutate({ ...details, openingAmount })
        }
      />
    </DialogDrawer>
  );
}
