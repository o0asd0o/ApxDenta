'use client';

import { Separator } from '@repo/ui/components/separator';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<typeof Separator>;

export const SidebarSeparator: React.FC<Props> = ({ className, ...props }) => {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn('bg-sidebar-border mx-2 w-auto', className)}
      {...props}
    />
  );
};
