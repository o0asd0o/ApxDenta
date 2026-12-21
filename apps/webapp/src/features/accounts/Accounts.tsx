import { Button, Skeleton } from '@repo/ui/components';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, Banknote, Boxes, Plus, Wallet } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { useRefreshAccounts } from './__common/queries';
import type { AccountActions, AccountPanel } from './__types';
import { AccountDetail } from './components/AccountDetail';
import AccountsList from './components/AccountsList';
import StatCard from './components/StatCard';
import { SaveAccount } from './SaveAccount';
import { TransferMoney } from './transfer/TransferMoney';

const Accounts: React.FC = () => {
  const trpc = useTRPC();
  const [panel, setPanel] = useState<AccountPanel>();
  const close = () => setPanel(undefined);
  const refresh = useRefreshAccounts();

  const query = useQuery({
    ...trpc.assets.getAllAssets.queryOptions({}),
    gcTime: 0,
    refetchOnWindowFocus: true,
  });

  const change = useMutation(
    trpc.assets.setAssetActive.mutationOptions({
      onSuccess: async (_, input) => {
        await refresh();
        toast.success(
          input.isActive ? 'Account activated' : 'Account deactivated',
        );
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  if (query.isPending)
    return (
      <div className="grid gap-6 p-6" aria-label="Loading accounts">
        <Skeleton className="h-20" />
        <Skeleton className="h-44" />
      </div>
    );

  if (
    !query.data ||
    query.error?.data?.code === 'FORBIDDEN' ||
    query.error?.data?.code === 'UNAUTHORIZED'
  )
    return (
      <div role="alert" className="p-10 text-center">
        {query.error?.data?.code === 'FORBIDDEN' ? (
          'You need finance access to view accounts.'
        ) : (
          <>
            Could not load accounts.{' '}
            <Button variant="outline" onClick={() => query.refetch()}>
              Retry
            </Button>
          </>
        )}
      </div>
    );

  const {
    accounts,
    liquid,
    total,
    physical,
    physicalPHP,
    canCreate,
    canUpdate,
  } = query.data.data;

  const active = accounts.filter((a) => a.isActive);
  const inactive = accounts.filter((a) => !a.isActive);

  const actions: AccountActions = {
    open: setPanel,
    canUpdate,
    canTransfer: canUpdate && active.length >= 2,
    changingId: change.isPending ? change.variables.id : undefined,
    setActive: (account) =>
      change.mutate({ id: account.id, isActive: !account.isActive }),
  };

  return (
    <div className="@container flex flex-col gap-6 p-4 text-[#233248] sm:p-6">
      {query.isRefetchError && (
        <p role="alert" className="text-sm text-red-600">
          Balances may be out of date.{' '}
          <Button variant="outline" onClick={() => query.refetch()}>
            Refresh
          </Button>
        </p>
      )}
      <div className="grid gap-y-4 border-b border-gray-100 pb-6 @min-[42rem]:grid-cols-3 @min-[42rem]:divide-x @min-[42rem]:divide-gray-100 @min-[42rem]:py-5 @min-[42rem]:pb-10">
        <StatCard
          title="Total asset value"
          value={total}
          pesos={physicalPHP}
          icon={<Wallet className="size-5" />}
        />
        <StatCard
          title="Liquid assets"
          value={liquid}
          icon={<Banknote className="size-5" />}
        />
        <StatCard
          title="Physical assets value"
          value={physical}
          pesos={physicalPHP}
          icon={<Boxes className="size-5" />}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">List Account</h2>
          <p className="text-sm text-slate-500">All accounts set up manually</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {canUpdate && (
            <Button
              variant="outline"
              className="gap-2 border-gray-200 text-primary-500 shadow-xs sm:px-4"
              disabled={!actions.canTransfer}
              onClick={() => setPanel({ kind: 'transfer' })}
            >
              <ArrowLeftRight className="size-4" />
              Transfer money
            </Button>
          )}
          {canCreate && (
            <Button
              className="gap-2 sm:px-4"
              onClick={() => setPanel({ kind: 'form' })}
            >
              <Plus className="size-4" />
              Add new account
            </Button>
          )}
        </div>
      </div>
      {canUpdate && active.length === 1 && (
        <p className="-mt-3 text-sm text-slate-500">
          Transfers require two active accounts.
        </p>
      )}
      <AccountsList
        title="Active list"
        accounts={active}
        actions={actions}
        empty={
          canCreate
            ? 'Add an account to start tracking clinic funds.'
            : 'No active accounts.'
        }
      />
      <AccountsList
        title="Inactive list"
        accounts={inactive}
        actions={actions}
        empty="No inactive accounts."
      />
      {panel?.kind === 'form' && (
        <SaveAccount account={panel.account} onClose={close} />
      )}
      {panel?.kind === 'detail' && (
        <AccountDetail
          key={panel.id}
          accounts={accounts}
          id={panel.id}
          actions={actions}
          onClose={close}
        />
      )}
      {panel?.kind === 'transfer' && (
        <TransferMoney
          accounts={active}
          fromId={panel.fromId}
          onClose={close}
        />
      )}
    </div>
  );
};

export default Accounts;
