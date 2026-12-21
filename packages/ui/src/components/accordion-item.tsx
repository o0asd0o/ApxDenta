'use client';

import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<typeof AccordionPrimitive.Item>;

export const AccordionItem: React.FC<Props> = ({ className, ...props }) => {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn('border-b last:border-b-0', className)}
      {...props}
    />
  );
};
