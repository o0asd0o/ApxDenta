'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type * as React from 'react';

import { TooltipProvider } from './tooltip-provider';

type Props = React.ComponentProps<typeof TooltipPrimitive.Root>;

export const Tooltip: React.FC<Props> = (props) => {
  return (
    <TooltipProvider>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipProvider>
  );
};
