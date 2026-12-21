'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type * as React from 'react';

type Props = React.ComponentProps<typeof TooltipPrimitive.Trigger>;

export const TooltipTrigger: React.FC<Props> = (props) => {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
};
