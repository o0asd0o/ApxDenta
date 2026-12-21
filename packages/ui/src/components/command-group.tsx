'use client';

import { cn } from '@repo/ui/lib/utils';
import { Command as CommandPrimitive } from 'cmdk';
import * as React from 'react';

type Props = React.ComponentProps<typeof CommandPrimitive.Group>;

export const CommandGroup: React.FC<Props> = ({ className, ...props }) => {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        'text-foreground [&_[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium',
        className,
      )}
      {...props}
    />
  );
};
