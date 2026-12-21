import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<'div'>;

export const SheetFooter: React.FC<Props> = ({ className, ...props }) => {
  return (
    <div
      data-slot="sheet-footer"
      className={cn('mt-auto flex gap-2 p-4', className)}
      {...props}
    />
  );
};
