'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type * as React from 'react';

type Props = React.ComponentProps<typeof TooltipPrimitive.Provider>;

export const TooltipProvider: React.FC<Props> = ({
  delayDuration = 0,
  ...props
}) => {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  );
};
