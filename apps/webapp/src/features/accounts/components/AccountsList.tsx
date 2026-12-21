import { ChevronDown } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import type { Account, AccountActions } from '../__types';
import AccountCard from './AccountCard';

type Props = {
  title: string;
  accounts: Account[];
  actions: AccountActions;
  empty: string;
};

const AccountsList: React.FC<Props> = ({ title, accounts, actions, empty }) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <section>
      <h3>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center gap-3 text-[11px] font-medium uppercase text-slate-500"
        >
          {title}
          <span className="h-px flex-1 bg-gray-100" />
          <span className="grid size-6 place-items-center rounded-full border border-gray-100">
            <ChevronDown
              className={`size-4 transition-transform ${expanded ? '' : '-rotate-90'}`}
            />
          </span>
        </button>
      </h3>
      {expanded && (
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
      )}
    </section>
  );
};

export default AccountsList;
