'use client';

import { Input } from '@repo/ui/components/input';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<typeof Input>;

export const SidebarInput: React.FC<Props> = ({ className, ...props }) => {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn('bg-background h-8 w-full shadow-none', className)}
      {...props}
    />
  );
};
