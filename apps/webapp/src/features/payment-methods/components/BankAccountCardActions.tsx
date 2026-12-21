import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Switch,
} from '@repo/ui/components';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

import type {
  BankAccountPaymentMethod,
  PaymentMethodActions,
} from '../__types';

type Props = {
  account: BankAccountPaymentMethod;
  actions: PaymentMethodActions;
};

export const BankAccountCardActions: React.FC<Props> = ({
  account,
  actions,
}) => {
  const { isActive } = account;
  const isToggling = actions.changingId === account.id;

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {actions.canManage ? (
        <>
          <Switch
            checked={isActive}
            disabled={Boolean(actions.changingId)}
            aria-label={`${isActive ? 'Disable' : 'Enable'} ${account.bankName}`}
            onCheckedChange={(checked) =>
              actions.toggleActive(account, checked)
            }
          />
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                aria-label={`Actions for ${account.bankName}`}
                disabled={isToggling}
                className="-mr-1 size-8 cursor-pointer p-0 text-slate-500"
              >
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem
                onSelect={() => actions.open({ kind: 'bank-form', account })}
              >
                <Pencil className="size-4" aria-hidden="true" />
                Edit bank account
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                disabled={account.hasBills}
                onSelect={() => actions.open({ kind: 'delete-bank', account })}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {account.hasBills ? 'Cannot delete (used in bills)' : 'Delete'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      ) : (
        <span
          className={cn(
            'rounded-md px-2 py-0.5 text-xs font-medium',
            isActive
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-gray-200 text-slate-600',
          )}
        >
          {isActive ? 'Enabled' : 'Disabled'}
        </span>
      )}
    </div>
  );
};

export default BankAccountCardActions;
