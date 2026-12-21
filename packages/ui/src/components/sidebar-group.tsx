'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'div'>;

export const SidebarGroup: React.FC<Props> = ({ className, ...props }) => {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn('relative flex w-full min-w-0 flex-col px-3', className)}
      {...props}
    />
  );
};
