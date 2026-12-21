'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<typeof DialogPrimitive.Title>;

export const DialogTitle: React.FC<Props> = ({ className, ...props }) => {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn('text-lg leading-none font-semibold', className)}
      {...props}
    />
  );
};
