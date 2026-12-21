import * as SheetPrimitive from '@radix-ui/react-dialog';
import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<typeof SheetPrimitive.Description>;

export const SheetDescription: React.FC<Props> = ({ className, ...props }) => {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
};
