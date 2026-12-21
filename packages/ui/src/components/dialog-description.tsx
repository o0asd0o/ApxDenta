'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<typeof DialogPrimitive.Description>;

export const DialogDescription: React.FC<Props> = ({ className, ...props }) => {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
};
