'use client';

import type { PurchaseStatus } from '@repo/schemas';
import type React from 'react';

import { cn } from '@/lib/utils';

import { PURCHASE_STATUS_LABELS } from './__helpers';

type Props = {
  status: PurchaseStatus;
};

const STATUS_TEXT_CLASS: Record<PurchaseStatus, string> = {
  PAID: 'text-teal-600',
  UNPAID: 'text-amber-600',
  CANCELLED: 'text-[#d45256]',
};

const STATUS_DOT_CLASS: Record<PurchaseStatus, string> = {
  PAID: 'bg-[#10c4c5]',
  UNPAID: 'bg-[#ee9c30]',
  CANCELLED: 'bg-[#e36769]',
};

const PurchaseStatusText: React.FC<Props> = ({ status }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide',
      STATUS_TEXT_CLASS[status],
    )}
  >
    <span className={cn('size-1.5 rounded-[2px]', STATUS_DOT_CLASS[status])} />
    {PURCHASE_STATUS_LABELS[status]}
  </span>
);

export default PurchaseStatusText;
