import type React from 'react';
import type { ReactNode } from 'react';

import { ClinicAccountIcon } from '@/components/ClinicAccountIcon';
import { getInitials } from '@/lib/utils';

import { timestamp } from '../__helpers';
import type { Account } from '../__types';

type Props = {
  account: Pick<Account, 'icon' | 'color'>;
  date: Date;
  actor: string | null;
  note?: string | null;
  children: ReactNode;
};

const ActivityRow: React.FC<Props> = ({
  account,
  date,
  actor,
  note,
  children,
}) => {
  return (
    <li className="relative flex gap-3 pt-8 before:absolute before:inset-y-0 before:left-4 before:w-px before:bg-slate-300 last:pb-8 last:before:bottom-auto last:before:h-12">
      <ClinicAccountIcon
        account={account}
        muted
        className="relative size-8 rounded-full bg-[#ebedf5] text-[#68748e] [&>svg]:size-4"
      />
      <div className="min-w-0 space-y-2 pt-1 break-words">
        <p className="font-medium">{children}</p>
        <p className="text-xs text-slate-500">Added {timestamp(date)}</p>
        {actor && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            By
            <span
              aria-hidden
              className="grid size-5 shrink-0 place-items-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600"
            >
              {getInitials(actor).slice(0, 2)}
            </span>
            <span className="min-w-0 font-medium text-[#233248]">{actor}</span>
          </p>
        )}
        {note && <p className="whitespace-pre-wrap text-slate-600">{note}</p>}
      </div>
    </li>
  );
};

export default ActivityRow;
