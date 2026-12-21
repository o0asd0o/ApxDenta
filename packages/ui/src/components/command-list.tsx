'use client';

import { cn } from '@repo/ui/lib/utils';
import { Command as CommandPrimitive } from 'cmdk';
import * as React from 'react';

type Props = React.ComponentProps<typeof CommandPrimitive.List>;

export const CommandList: React.FC<Props> = ({ className, ...props }) => {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        'max-h-[300px] scroll-py-1 overflow-x-hidden overflow-y-auto',
        className,
      )}
      {...props}
    />
  );
};
