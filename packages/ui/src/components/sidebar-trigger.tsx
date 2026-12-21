'use client';

import { Button } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';
import { ChevronLeft } from 'lucide-react';
import * as React from 'react';

import { useSidebar } from './sidebar-context';

type Props = React.ComponentProps<typeof Button>;

export const SidebarTrigger: React.FC<Props> = ({
  className,
  onClick,
  ...props
}) => {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      className={cn('size-7 p-1', className)}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <ChevronLeft />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  );
};
