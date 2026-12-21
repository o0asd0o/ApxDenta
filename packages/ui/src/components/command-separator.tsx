'use client';

import { cn } from '@repo/ui/lib/utils';
import { Command as CommandPrimitive } from 'cmdk';
import * as React from 'react';

type Props = React.ComponentProps<typeof CommandPrimitive.Separator>;

export const CommandSeparator: React.FC<Props> = ({ className, ...props }) => {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn('bg-border -mx-1 h-px', className)}
      {...props}
    />
  );
};
