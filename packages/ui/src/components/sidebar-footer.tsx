'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'div'>;

export const SidebarFooter: React.FC<Props> = ({ className, ...props }) => {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn('flex flex-col gap-2 px-3 py-2', className)}
      {...props}
    />
  );
};
