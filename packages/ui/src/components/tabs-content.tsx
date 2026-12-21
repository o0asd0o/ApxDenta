'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<typeof TabsPrimitive.Content>;

export const TabsContent: React.FC<Props> = ({ className, ...props }) => {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn('flex-1 outline-none', className)}
      {...props}
    />
  );
};
