import { Button, Skeleton } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeftRight, Pencil, Power } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { ClinicAccountIcon } from '@/components/ClinicAccountIcon';
import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { money } from '../__helpers';
import type { Account, AccountActions } from '../__types';
import ActivityRow from './ActivityRow';

type Props = {
  id: string;
  accounts: Account[];
  actions: AccountActions;
  onClose: () => void;
};

const AccountDetail: React.FC<Props> = ({ id, accounts, actions, onClose }) => {
  const trpc = useTRPC();
  const { drawerProps } = useSheetDismiss(onClose);
  const [page, setPage] = useState(1);

  const query = useQuery({
    ...trpc.assets.getAsset.queryOptions({ id, page }),
    gcTime: 0,
  });

  const account = query.isSuccess ? query.data.data.account : undefined;
  const activity = query.data?.data.activity ?? [];

  const statusLabel = account?.isActive
    ? 'Deactivate account'
    : 'Activate account';

  return (
    <DialogDrawer
      {...drawerProps}
      rawBody
      title={<span className="max-[350px]:text-base">Detail Account</span>}
      contentClassName="bg-white text-[#233248]"
      headerAction={
        account &&
        actions.canUpdate && (
          <div className="mr-3 flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              aria-label={statusLabel}
              title={statusLabel}
              className={
                account.isActive
                  ? 'size-8 p-0 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600'
                  : 'size-8 p-0 text-green-600 hover:border-green-200 hover:bg-green-50 hover:text-green-700'
              }
              disabled={!!actions.changingId}
              isLoading={actions.changingId === id}
              onClick={() => actions.setActive(account)}
            >
              {actions.changingId !== id && <Power className="size-4" />}
            </Button>
            <Button
              variant="outline"
              aria-label="Edit account"
              title="Edit account"
              className="size-8 p-0 text-slate-500 hover:text-primary-500"
              onClick={() => actions.open({ kind: 'form', account })}
            >
              <Pencil className="size-4" />
            </Button>
          </div>
        )
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50">
        {query.isPending && <Skeleton className="m-6 h-48" />}
        {query.isError && (
          <div role="alert" className="p-6 text-center">
            Could not load account.{' '}
            <Button variant="outline" onClick={() => query.refetch()}>
              Retry
            </Button>
          </div>
        )}
        {account && (
          <>
            <div className="flex flex-col items-center gap-3 bg-white px-6 pt-6 pb-10 text-center">
              <ClinicAccountIcon account={account} muted={!account.isActive} />
              <div className="max-w-full break-words">
                <h2 className="text-lg font-bold">{account.name}</h2>
                {account.description && (
                  <p className="mx-auto mt-1 max-w-64 text-sm whitespace-pre-wrap text-slate-500">
                    {account.description}
                  </p>
                )}
              </div>
              <p className="my-2 text-3xl font-bold break-all">
                {money(account.currentAmount)}
              </p>
              {account.isActive && actions.canUpdate && (
                <Button
                  disabled={!actions.canTransfer}
                  className="gap-2 px-6"
                  onClick={() => actions.open({ kind: 'transfer', fromId: id })}
                >
                  <ArrowLeftRight className="size-4" />
                  Transfer Money
                </Button>
              )}
            </div>
            <ol className="px-6 text-sm" aria-label="Account activity">
              {activity.map((item) => (
                <ActivityRow
                  key={item.id}
                  account={
                    item.targetType === 'bill'
                      ? { icon: 'receipt', color: account.color }
                      : (accounts.find((other) => other.id === item.targetId) ??
                        account)
                  }
                  date={item.createdAt}
                  actor={item.actor}
                  note={item.note}
                >
                  {item.label}{' '}
                  {item.targetType === 'bill' ? (
                    <Link
                      className={linkStyle}
                      to="/bills/$billId"
                      params={{ billId: item.targetId }}
                    >
                      {item.party}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className={linkStyle}
                      onClick={() =>
                        actions.open({ kind: 'detail', id: item.targetId })
                      }
                    >
                      {item.party}
                    </button>
                  )}
                  {' · '}
                  <strong>{money(item.amount, true)}</strong>
                </ActivityRow>
              ))}
              {!query.data?.hasNextPage && (
                <ActivityRow
                  account={account}
                  date={account.createdAt}
                  actor={account.creator}
                >
                  Account opened
                  {account.openingAmount && (
                    <>
                      {' '}
                      · <strong>{money(account.openingAmount, true)}</strong>
                    </>
                  )}
                </ActivityRow>
              )}
            </ol>
            {(page > 1 || query.data?.hasNextPage) && (
              <div className="flex justify-between p-6">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Newer
                </Button>
                <Button
                  variant="outline"
                  disabled={!query.data?.hasNextPage}
                  onClick={() => setPage(page + 1)}
                >
                  Older
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </DialogDrawer>
  );
};

const linkStyle =
  'max-w-full cursor-pointer break-words text-left font-semibold text-primary-500 underline decoration-dashed underline-offset-4 hover:decoration-solid';

export default AccountDetail;

export { AccountDetail };
