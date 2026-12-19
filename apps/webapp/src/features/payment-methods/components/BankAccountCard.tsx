import { assetFileUrl } from '@/components/inventory/asset-file-url';
import { cn } from '@/lib/utils';
import {
  Button,
  Card,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Switch,
} from '@repo/ui/components';
import {
  Building2,
  Check,
  Copy,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type {
  BankAccountPaymentMethod,
  PaymentMethodActions,
} from '../__types';
import { LinkedAccountBadge } from './LinkedAccountBadge';

type Props = {
  account: BankAccountPaymentMethod;
  actions: PaymentMethodActions;
};

export function BankAccountCard({ account, actions }: Props) {
  const [copied, setCopied] = useState(false);
  const { isActive } = account;
  const isToggling = actions.changingId === account.id;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopied(true);
      toast.success('Account number copied');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Could not copy account number');
    }
  };

  return (
    <Card
      className={cn(
        'flex flex-col justify-between gap-4 rounded-xl border-gray-200 p-[18px] text-[#233248] transition-colors hover:border-primary-200',
        !isActive && 'bg-[#f3f4f6] text-slate-600',
      )}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {account.image ? (
              <div
                className={cn(
                  'grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-gray-200 bg-white p-1',
                  !isActive && 'opacity-75',
                )}
              >
                <img
                  src={assetFileUrl(account.image.url)}
                  alt={`${account.bankName} logo or QR`}
                  width={48}
                  height={48}
                  className="size-full object-contain"
                />
              </div>
            ) : (
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-12 shrink-0 place-items-center rounded-xl',
                  isActive
                    ? 'bg-primary-50 text-primary-600'
                    : 'bg-gray-200 text-slate-500',
                )}
              >
                <Building2 className="size-5" />
              </span>
            )}

            <div className="min-w-0">
              <h3
                className={cn(
                  'truncate text-sm font-bold leading-5 text-[#233248]',
                  !isActive && 'text-slate-600',
                )}
                title={account.bankName}
              >
                {account.bankName}
              </h3>
              <p
                className="mt-0.5 truncate text-xs text-slate-600"
                title={account.accountName}
              >
                {account.accountName}
              </p>
            </div>
          </div>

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
                      onSelect={() =>
                        actions.open({ kind: 'bank-form', account })
                      }
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                      Edit bank account
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      disabled={account.hasBills}
                      onSelect={() =>
                        actions.open({ kind: 'delete-bank', account })
                      }
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      {account.hasBills
                        ? 'Cannot delete (used in bills)'
                        : 'Delete'}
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
        </div>

        <div
          className={cn(
            'flex items-center justify-between gap-2 rounded-lg border border-gray-100 bg-slate-50/70 px-3 py-2',
            !isActive && 'border-gray-200 bg-white/60',
          )}
        >
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Account number
            </p>
            <p
              className="mt-0.5 truncate text-sm font-semibold tabular-nums text-[#233248]"
              title={account.accountNumber}
            >
              {account.accountNumber}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={handleCopy}
            aria-label={`Copy account number for ${account.bankName}`}
            className="size-8 shrink-0 cursor-pointer p-0 text-slate-600 hover:bg-white hover:text-[#233248]"
          >
            {copied ? (
              <Check className="size-4 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'space-y-2 border-t border-gray-100 pt-3',
          !isActive && 'border-gray-200',
        )}
      >
        <LinkedAccountBadge account={account.linkedAccount} muted={!isActive} />
        {account.instructions && (
          <p
            className="line-clamp-2 text-xs leading-relaxed text-slate-600"
            title={account.instructions}
          >
            {account.instructions}
          </p>
        )}
      </div>
    </Card>
  );
}
