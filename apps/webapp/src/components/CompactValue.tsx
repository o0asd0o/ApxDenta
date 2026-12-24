import { Tooltip, TooltipContent, TooltipTrigger } from '@repo/ui/components';
import type React from 'react';

import {
  type CompactValueFormat,
  getCompactDisplay,
} from '@/lib/compact-number';
import { cn } from '@/lib/utils';

type Props = {
  value: number | string;
  format?: CompactValueFormat;
  signed?: boolean;
  fixedDecimals?: boolean;
  className?: string;
};

const CompactValue: React.FC<Props> = ({
  value,
  format = 'number',
  signed = false,
  fixedDecimals = false,
  className,
}) => {
  const { display, exact, isCompacted } = getCompactDisplay(
    value,
    format,
    signed,
    fixedDecimals,
  );

  if (!isCompacted) {
    return <span className={cn('tabular-nums', className)}>{display}</span>;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          aria-label={exact}
          className={cn(
            'cursor-default rounded-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            className,
          )}
        >
          {display}
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={4}>
        <span className="tabular-nums">{exact}</span>
      </TooltipContent>
    </Tooltip>
  );
};

export default CompactValue;
