'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'div'>;

export const DialogFooter: React.FC<Props> = ({ className, ...props }) => {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end mt-4',
        className,
      )}
      {...props}
    />
  );
};
