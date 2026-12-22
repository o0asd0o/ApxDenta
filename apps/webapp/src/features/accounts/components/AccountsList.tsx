import type React from 'react';

import DisclosureSection from '@/components/DisclosureSection';

import type { Account, AccountActions } from '../__types';
import AccountCard from './AccountCard';

type Props = {
  title: string;
  accounts: Account[];
  actions: AccountActions;
  empty: string;
};

const AccountsList: React.FC<Props> = ({ title, accounts, actions, empty }) => {
  return (
    <DisclosureSection title={title} heading="h3" defaultOpen>
      <div className="mt-3 grid grid-cols-1 gap-4 @min-[38rem]:grid-cols-2 @min-[57rem]:grid-cols-3">
        {accounts.map((account) => (
          <AccountCard key={account.id} account={account} actions={actions} />
        ))}
        {!accounts.length && (
          <p className="col-span-full rounded-xl border border-dashed px-4 py-7 text-center text-sm text-slate-500">
            {empty}
          </p>
        )}
      </div>
    </DisclosureSection>
  );
};

export default AccountsList;
