import { Badge } from '@repo/ui/components';
import type React from 'react';

import { cn } from '@/lib/utils';

import {
  STOCK_STATUS_COLOR_STYLES,
  formatStockStatusLabel,
} from '../__helpers';
import type { StockStatusBadgeProps } from '../__types';

type Props = StockStatusBadgeProps;

export const StockStatusBadge: React.FC<Props> = ({
  status,
  className,
  showDot = true,
}) => {
  const styles = STOCK_STATUS_COLOR_STYLES[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        'rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]',
        styles.badgeClassName,
        className,
      )}
    >
      {showDot ? (
        <span className={cn('size-1.5 rounded-full', styles.dotClassName)} />
      ) : null}
      {formatStockStatusLabel(status)}
    </Badge>
  );
};

export default StockStatusBadge;
