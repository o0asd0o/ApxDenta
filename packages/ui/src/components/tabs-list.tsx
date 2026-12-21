'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<typeof TabsPrimitive.List>;

export const TabsList: React.FC<Props> = ({ className, ...props }) => {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        'bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]',
        className,
      )}
      {...props}
    />
  );
};
