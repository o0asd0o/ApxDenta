import * as SheetPrimitive from '@radix-ui/react-dialog';
import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<typeof SheetPrimitive.Title>;

export const SheetTitle: React.FC<Props> = ({ className, ...props }) => {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn('text-foreground font-bold', className)}
      {...props}
    />
  );
};
