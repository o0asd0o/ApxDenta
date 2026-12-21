import { Button, Card } from '@repo/ui/components';
import { Banknote, Lock, Pencil } from 'lucide-react';
import type React from 'react';

import { formatPhpAmount } from '../__helpers';
import type { CashPaymentMethod } from '../__types';
import { LinkedAccountBadge } from './LinkedAccountBadge';

type Props = {
  cash: CashPaymentMethod;
  canManage: boolean;
  onEdit: () => void;
};

export const CashMethodCard: React.FC<Props> = ({
  cash,
  canManage,
  onEdit,
}) => {
  return (
    <section aria-labelledby="cash-method-heading" className="space-y-3">
      <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-wide text-slate-500">
        <span id="cash-method-heading">Default method</span>
        <span className="h-px flex-1 bg-gray-100" />
      </div>

      <Card className="rounded-xl border-gray-200 p-5 text-[#233248]">
        <div className="flex flex-col gap-5 @min-[44rem]:flex-row @min-[44rem]:items-start @min-[44rem]:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"
            >
              <Banknote className="size-6" />
            </span>

            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#233248]">
                  {cash.name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">
                  <Lock className="size-3" aria-hidden="true" />
                  Always enabled
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {cash.currency}
                </span>
              </div>

              <p className="text-sm text-slate-600">
                Built-in cash payment input for clinic billing. Cash stays
                active for every organization and cannot be disabled.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                <LinkedAccountBadge account={cash.linkedAccount} />
              </div>
            </div>
          </div>

          {canManage && (
            <Button
              type="button"
              variant="outline"
              onClick={onEdit}
              className="shrink-0 cursor-pointer gap-2 self-start border-gray-200 text-[#233248] hover:border-primary-300"
            >
              <Pencil className="size-4" aria-hidden="true" />
              Edit Cash
            </Button>
          )}
        </div>

        <div className="mt-5 border-t border-gray-100 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Quick-amount presets
          </p>
          {cash.cashPresets.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {cash.cashPresets.map((amount) => (
                <span
                  key={amount}
                  className="inline-flex items-center rounded-lg border border-gray-200 bg-slate-50/70 px-3 py-1.5 text-sm font-medium tabular-nums text-[#233248]"
                >
                  {formatPhpAmount(amount)}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">
              No quick-amount presets configured. Staff will enter cash amounts
              manually at billing.
            </p>
          )}
        </div>
      </Card>
    </section>
  );
};

export default CashMethodCard;
