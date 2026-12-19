import { ClinicAccountIcon } from '@/components/ClinicAccountIcon';
import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';
import { Button, Skeleton } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, Banknote, Pencil, ReceiptText } from 'lucide-react';
import { useState } from 'react';
import { money, timestamp } from '../__helpers';
import type { AccountActions } from '../__types';

export function AccountDetail({
  id,
  actions,
  onClose,
}: { id: string; actions: AccountActions; onClose: () => void }) {
  const trpc = useTRPC();
  const { drawerProps } = useSheetDismiss(onClose);
  const [page, setPage] = useState(1);
  const query = useQuery({
    ...trpc.assets.getAsset.queryOptions({ id, page }),
    gcTime: 0,
  });
  const account = query.isSuccess ? query.data.data.account : undefined;
  const activity = query.data?.data.activity ?? [];
  return (
    <DialogDrawer
      {...drawerProps}
      rawBody
      title="Detail account"
      contentClassName="bg-white text-[#233248]"
      headerAction={
        account &&
        actions.canUpdate && (
          <Button
            variant="outline"
            aria-label="Edit account"
            className="p-1.5 text-slate-500"
            onClick={() => actions.open({ kind: 'form', account })}
          >
            <Pencil className="size-4" />
          </Button>
        )
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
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
            <div className="flex flex-col items-center gap-3 border-b border-gray-100 px-6 py-10 text-center">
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
                  Transfer money
                </Button>
              )}
            </div>
            <ol
              className="space-y-6 px-6 py-8 text-sm"
              aria-label="Account activity"
            >
              {activity.map((item) => (
                <li className="flex gap-3" key={item.id}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-slate-50 text-slate-500">
                    {item.id.startsWith('bill-') ? (
                      <ReceiptText className="size-4" />
                    ) : (
                      <ArrowLeftRight className="size-4" />
                    )}
                  </span>
                  <div className="min-w-0 space-y-1 break-words">
                    <p className="font-medium">
                      {item.label}{' '}
                      <span className="text-primary-500">{item.party}</span> ·{' '}
                      {money(item.amount, true)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {timestamp(item.createdAt)}
                    </p>
                    {item.actor && (
                      <p className="text-xs text-slate-500">By {item.actor}</p>
                    )}
                    {item.note && (
                      <p className="whitespace-pre-wrap text-slate-600">
                        {item.note}
                      </p>
                    )}
                  </div>
                </li>
              ))}
              {!query.data?.hasNextPage && (
                <li className="flex gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-slate-50 text-slate-500">
                    <Banknote className="size-4" />
                  </span>
                  <div>
                    <p className="font-medium">
                      Account opened
                      {account.openingAmount &&
                        ` · ${money(account.openingAmount, true)}`}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {timestamp(account.createdAt)}
                      {account.creator && ` · By ${account.creator}`}
                    </p>
                  </div>
                </li>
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
}
