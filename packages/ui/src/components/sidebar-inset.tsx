'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'main'>;

export const SidebarInset: React.FC<Props> = ({ className, ...props }) => {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        'min-w-0 bg-background relative flex w-full flex-1 flex-col pt-[env(safe-area-inset-top)]',
        'md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2',
        className,
      )}
      {...props}
    />
  );
};
