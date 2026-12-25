import type { RecurringExpenseStatus } from '@repo/schemas';
import type React from 'react';

import { RECURRING_STATUS_LABELS } from '../__helpers';

const STATUS_DOT: Record<RecurringExpenseStatus, string> = {
  ACTIVE: 'bg-[#10c4c5]',
  PAUSED: 'bg-[#ee9c30]',
  COMPLETED: 'bg-slate-400',
};

const STATUS_TEXT: Record<RecurringExpenseStatus, string> = {
  ACTIVE: 'text-teal-700',
  PAUSED: 'text-amber-700',
  COMPLETED: 'text-slate-600',
};

type Props = {
  status: RecurringExpenseStatus;
};

const RecurringStatusBadge: React.FC<Props> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[13px] font-medium ${STATUS_TEXT[status]}`}
    >
      <span
        className={`size-2 shrink-0 rounded-full ${STATUS_DOT[status]}`}
        aria-hidden="true"
      />
      {RECURRING_STATUS_LABELS[status]}
    </span>
  );
};

export default RecurringStatusBadge;
