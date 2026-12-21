import {
  Button,
  Card,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components';
import {
  ArrowLeftRight,
  Eye,
  MoreHorizontal,
  Pencil,
  Power,
} from 'lucide-react';
import type React from 'react';

import { ClinicAccountIcon } from '@/components/ClinicAccountIcon';
import { cn } from '@/lib/utils';

import { money } from '../__helpers';
import type { Account, AccountActions } from '../__types';

type Props = {
  account: Account;
  actions: AccountActions;
};

const AccountCard: React.FC<Props> = ({ account, actions }) => {
  const { name, id, isActive } = account;
  const view = () => actions.open({ kind: 'detail', id });

  return (
    <Card
      className={cn(
        'relative gap-4 rounded-xl border-gray-200 p-[18px] text-[#233248] transition-colors hover:border-primary-200',
        !isActive && 'bg-[#f3f4f6] text-[#818ba1]',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <ClinicAccountIcon
            account={account}
            muted={!isActive}
            className="size-14"
          />
          <div className="min-w-0">
            <button
              type="button"
              onClick={view}
              title={name}
              className="block max-w-full cursor-pointer truncate text-left text-xs font-medium uppercase text-slate-500 after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-primary-500"
            >
              {name}
            </button>
            <p
              className={cn(
                'mt-1 text-lg break-all leading-6',
                isActive && 'font-bold',
              )}
            >
              {money(account.currentAmount)}
            </p>
          </div>
        </div>
        {isActive ? (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                aria-label={`Actions for ${name}`}
                className="-mt-1 -mr-1 p-1 text-slate-500"
              >
                <MoreHorizontal className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem onSelect={view}>
                <Eye />
                View details
              </DropdownMenuItem>
              {actions.canUpdate && (
                <>
                  <DropdownMenuItem
                    onSelect={() => actions.open({ kind: 'form', account })}
                  >
                    <Pencil />
                    Edit account
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!actions.canTransfer}
                    onSelect={() =>
                      actions.open({ kind: 'transfer', fromId: id })
                    }
                  >
                    <ArrowLeftRight />
                    Transfer money
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!!actions.changingId}
                    variant="destructive"
                    onSelect={() => actions.setActive(account)}
                  >
                    <Power />
                    Deactivate
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          actions.canUpdate && (
            <Button
              variant="outline"
              className="h-7 border-gray-200 px-4 text-primary-500 shadow-xs"
              disabled={!!actions.changingId}
              isLoading={actions.changingId === id}
              onClick={() => actions.setActive(account)}
            >
              Activate
            </Button>
          )
        )}
      </div>
      <p
        className={cn(
          'truncate border-t border-gray-100 pt-4 text-xs text-slate-500',
          !isActive && 'border-gray-200 text-[#778196]',
        )}
        title={account.description || undefined}
      >
        {account.description || '—'}
      </p>
    </Card>
  );
};

export default AccountCard;
