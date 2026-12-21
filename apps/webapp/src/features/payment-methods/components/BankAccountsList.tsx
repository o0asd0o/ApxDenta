import { Button } from '@repo/ui/components';
import { ChevronDown, Plus } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import type {
  BankAccountPaymentMethod,
  PaymentMethodActions,
} from '../__types';
import { BankAccountCard } from './BankAccountCard';

type Props = {
  title: string;
  accounts: BankAccountPaymentMethod[];
  actions: PaymentMethodActions;
  empty: string;
  showCreateAction?: boolean;
};

export const BankAccountsList: React.FC<Props> = ({
  title,
  accounts,
  actions,
  empty,
  showCreateAction = false,
}) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <section>
      <h3>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="flex w-full cursor-pointer items-center gap-3 text-[11px] font-medium uppercase tracking-wide text-slate-500"
        >
          <span>
            {title} ({accounts.length})
          </span>
          <span className="h-px flex-1 bg-gray-100" />
          <span className="grid size-6 place-items-center rounded-full border border-gray-100">
            <ChevronDown
              aria-hidden="true"
              className={`size-4 transition-transform ${expanded ? '' : '-rotate-90'}`}
            />
          </span>
        </button>
      </h3>

      {expanded && (
        <div className="mt-3 grid grid-cols-1 gap-4 @min-[38rem]:grid-cols-2 @min-[57rem]:grid-cols-3">
          {accounts.map((account) => (
            <BankAccountCard
              key={account.id}
              account={account}
              actions={actions}
            />
          ))}
          {accounts.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center">
              <p className="max-w-md text-sm text-slate-600">{empty}</p>
              {showCreateAction && actions.canManage && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => actions.open({ kind: 'bank-form' })}
                  className="cursor-pointer gap-2 border-gray-200 text-primary-600"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add bank account
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default BankAccountsList;
