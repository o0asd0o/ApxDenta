'use client';

import { Slot } from '@radix-ui/react-slot';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'div'> & { asChild?: boolean };

export const SidebarGroupLabel: React.FC<Props> = ({
  className,
  asChild = false,
  ...props
}) => {
  const Comp = asChild ? Slot : 'div';

  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        'tracking-wider text-sidebar-foreground/70 pointer-events-none ring-sidebar-ring flex h-8 shrink-0 items-center rounded-md px-3 font-semibold text-[10px] uppercase outline-hidden transition-[margin,opacity] duration-200 ease-[cubic-bezier(.86,.33,.58,1)] focus-visible:ring-2 [&>svg]:size-4.5 [&>svg]:shrink-0',
        'group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0',
        className,
      )}
      {...props}
    />
  );
};
