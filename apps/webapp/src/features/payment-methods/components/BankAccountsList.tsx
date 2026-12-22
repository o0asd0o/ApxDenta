import { Button } from '@repo/ui/components';
import { Plus } from 'lucide-react';
import type React from 'react';

import DisclosureSection from '@/components/DisclosureSection';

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
  return (
    <DisclosureSection
      title={`${title} (${accounts.length})`}
      heading="h3"
      defaultOpen
    >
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
    </DisclosureSection>
  );
};

export default BankAccountsList;
