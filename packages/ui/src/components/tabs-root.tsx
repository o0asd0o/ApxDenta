'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<typeof TabsPrimitive.Root>;

export const Tabs: React.FC<Props> = ({ className, ...props }) => {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn('flex flex-col gap-2', className)}
      {...props}
    />
  );
};
