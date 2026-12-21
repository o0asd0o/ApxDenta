'use client';

import { cn } from '@repo/ui/lib/utils';
import { Command as CommandPrimitive } from 'cmdk';
import * as React from 'react';

type Props = React.ComponentProps<typeof CommandPrimitive>;

export const Command: React.FC<Props> = ({ className, ...props }) => {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        'bg-popover text-popover-foreground flex h-full w-full flex-col overflow-hidden rounded-md',
        className,
      )}
      {...props}
    />
  );
};
