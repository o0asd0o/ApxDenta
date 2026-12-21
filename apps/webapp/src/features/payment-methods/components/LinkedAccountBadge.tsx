import { AlertTriangle, Landmark } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

import type { LinkedClinicAccount } from '../__types';

type Props = {
  account: LinkedClinicAccount | null;
  muted?: boolean;
};

export const LinkedAccountBadge: React.FC<Props> = ({ account, muted }) => {
  if (!account) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
        <Landmark
          className="size-3.5 shrink-0 text-slate-400"
          aria-hidden="true"
        />
        <span>No linked clinic account</span>
      </span>
    );
  }

  if (!account.isActive) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800"
        title="This clinic account is currently inactive on the Accounts page."
      >
        <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{account.name}</span>
        <span className="shrink-0 font-normal text-amber-700">(Inactive)</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-[#233248]',
        muted && 'border-gray-200 bg-white/70 text-slate-600',
      )}
    >
      <Landmark
        className="size-3.5 shrink-0 text-slate-500"
        aria-hidden="true"
      />
      <span className="truncate">{account.name}</span>
    </span>
  );
};

export default LinkedAccountBadge;
