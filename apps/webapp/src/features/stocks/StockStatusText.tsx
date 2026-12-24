'use client';

import type { StockStatus } from '@repo/schemas';
import type React from 'react';

import { cn } from '@/lib/utils';

import { formatStockStatusLabel } from './__helpers';

type Props = {
  status: StockStatus;
};

const STOCK_STATUS_TEXT_CLASS: Record<StockStatus, string> = {
  IN_STOCK: 'text-teal-700',
  LOW_STOCK: 'text-amber-700',
  OUT_OF_STOCK: 'text-[#be123c]',
};

const STOCK_STATUS_DOT_CLASS: Record<StockStatus, string> = {
  IN_STOCK: 'bg-[#10c4c5]',
  LOW_STOCK: 'bg-[#ee9c30]',
  OUT_OF_STOCK: 'bg-[#e36769]',
};

const StockStatusText: React.FC<Props> = ({ status }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide',
      STOCK_STATUS_TEXT_CLASS[status],
    )}
  >
    <span
      className={cn('size-1.5 rounded-[2px]', STOCK_STATUS_DOT_CLASS[status])}
    />
    {formatStockStatusLabel(status)}
  </span>
);

export default StockStatusText;
