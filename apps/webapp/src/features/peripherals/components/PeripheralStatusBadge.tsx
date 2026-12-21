import type { PeripheralUnitDisplayStatus } from '@repo/schemas';
import type React from 'react';

import { cn } from '@/lib/utils';

const statuses = {
  ACTIVE: { label: 'Active', text: 'text-teal-600', dot: 'bg-[#10c4c5]' },
  USED: { label: 'Used', text: 'text-teal-600', dot: 'bg-[#10c4c5]' },
  NOT_USED: { label: 'Not used', text: 'text-[#d45256]', dot: 'bg-rose-400' },
  DRAFT: { label: 'Draft', text: 'text-slate-500', dot: 'bg-slate-400' },
  ARCHIVED: { label: 'Archived', text: 'text-gray-500', dot: 'bg-gray-400' },
};

type Props = {
  status: PeripheralUnitDisplayStatus | 'ACTIVE';
};

export const PeripheralStatusBadge: React.FC<Props> = ({ status }) => {
  const { label, text, dot } = statuses[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] font-bold uppercase tracking-wide',
        text,
      )}
    >
      <span className={cn('size-1.5 rounded-[2px]', dot)} />
      {label}
    </span>
  );
};

export default PeripheralStatusBadge;
