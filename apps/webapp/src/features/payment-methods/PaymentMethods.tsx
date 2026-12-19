import { useTRPC } from '@/lib/trpc';
import { Button, Skeleton } from '@repo/ui/components';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Building2, CheckCircle2, Landmark, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DeleteBankAccount } from './DeleteBankAccount';
import { SaveBankAccount } from './SaveBankAccount';
import { SaveCashMethod } from './SaveCashMethod';
import { useRefreshPaymentMethods } from './__common/queries';
import type { PaymentMethodActions, PaymentMethodPanel } from './__types';
import { BankAccountsList } from './components/BankAccountsList';
import { CashMethodCard } from './components/CashMethodCard';
import { SummaryStat } from './components/SummaryStat';

export default function PaymentMethods() {
  const trpc = useTRPC();
  const [panel, setPanel] = useState<PaymentMethodPanel>();
  const close = () => setPanel(undefined);
  const refresh = useRefreshPaymentMethods();

  const query = useQuery({
    ...trpc.paymentMethods.getAllPaymentMethods.queryOptions({}),
    gcTime: 0,
    refetchOnWindowFocus: true,
  });

  const toggleMutation = useMutation(
    trpc.paymentMethods.setPaymentMethodActive.mutationOptions({
      onSuccess: async (_, input) => {
        await refresh();
        toast.success(
          input.isActive ? 'Bank account enabled' : 'Bank account disabled',
        );
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  if (query.isPending) {
    return (
      <div className="grid gap-6 p-6" aria-label="Loading payment methods">
        <Skeleton className="h-20" />
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
      </div>
    );
  }

  if (
    !query.data ||
    query.error?.data?.code === 'FORBIDDEN' ||
    query.error?.data?.code === 'UNAUTHORIZED'
  ) {
    return (
      <div role="alert" className="p-10 text-center text-sm text-slate-600">
        {query.error?.data?.code === 'FORBIDDEN' ? (
          'You need finance access to view payment methods.'
        ) : (
          <div className="flex flex-col items-center gap-3">
            <p>Could not load payment methods.</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => query.refetch()}
              className="cursor-pointer"
            >
              Retry
            </Button>
          </div>
        )}
      </div>
    );
  }

  const { cash, bankAccounts, availableAccounts, summary, canManage } =
    query.data.data;

  const activeBanks = bankAccounts.filter((item) => item.isActive);
  const inactiveBanks = bankAccounts.filter((item) => !item.isActive);

  const actions: PaymentMethodActions = {
    canManage,
    changingId: toggleMutation.isPending
      ? toggleMutation.variables.id
      : undefined,
    open: setPanel,
    toggleActive: (account, nextActive) =>
      toggleMutation.mutate({ id: account.id, isActive: nextActive }),
  };

  return (
    <div className="@container flex flex-col gap-6 p-4 text-[#233248] sm:p-6">
      {query.isRefetchError && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          <span>Payment methods may be out of date.</span>
          <Button
            type="button"
            variant="outline"
            onClick={() => query.refetch()}
            className="h-8 cursor-pointer border-red-200 bg-white text-red-700"
          >
            Refresh
          </Button>
        </div>
      )}

      <div className="grid gap-y-4 border-b border-gray-100 pb-6 @min-[42rem]:grid-cols-3 @min-[42rem]:divide-x @min-[42rem]:divide-gray-100 @min-[42rem]:py-5 @min-[42rem]:pb-8">
        <SummaryStat
          title="Active methods"
          value={summary.activeCount}
          detail="Cash + enabled banks"
          icon={<CheckCircle2 className="size-5" />}
        />
        <SummaryStat
          title="Bank accounts"
          value={summary.bankAccountCount}
          detail={`${activeBanks.length} enabled`}
          icon={<Building2 className="size-5" />}
        />
        <SummaryStat
          title="Linked to Clinic Accounts"
          value={summary.linkedCount}
          detail={`of ${1 + summary.bankAccountCount} total`}
          icon={<Landmark className="size-5" />}
        />
      </div>

      <CashMethodCard
        cash={cash}
        canManage={canManage}
        onEdit={() => setPanel({ kind: 'edit-cash' })}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div>
          <h2 className="text-lg font-bold text-[#233248]">Bank accounts</h2>
          <p className="text-sm text-slate-600">
            Receiving clinic bank accounts available for patient transfers.
          </p>
        </div>
        {canManage && (
          <Button
            type="button"
            className="cursor-pointer gap-2 sm:px-4"
            onClick={() => setPanel({ kind: 'bank-form' })}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add bank account
          </Button>
        )}
      </div>

      <BankAccountsList
        title="Active bank accounts"
        accounts={activeBanks}
        actions={actions}
        showCreateAction
        empty={
          canManage
            ? 'No active bank accounts yet. Add a receiving clinic bank account to accept bank transfers.'
            : 'No active bank accounts have been configured yet.'
        }
      />

      {inactiveBanks.length > 0 && (
        <BankAccountsList
          title="Disabled bank accounts"
          accounts={inactiveBanks}
          actions={actions}
          empty="No disabled bank accounts."
        />
      )}

      {panel?.kind === 'edit-cash' && (
        <SaveCashMethod
          cash={cash}
          availableAccounts={availableAccounts}
          onClose={close}
        />
      )}

      {panel?.kind === 'bank-form' && (
        <SaveBankAccount
          account={panel.account}
          availableAccounts={availableAccounts}
          onClose={close}
        />
      )}

      {panel?.kind === 'delete-bank' && (
        <DeleteBankAccount account={panel.account} onClose={close} />
      )}
    </div>
  );
}
