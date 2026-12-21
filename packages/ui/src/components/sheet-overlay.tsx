import * as SheetPrimitive from '@radix-ui/react-dialog';
import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<typeof SheetPrimitive.Overlay>;

export const SheetOverlay: React.FC<Props> = ({ className, ...props }) => {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        'data-[state=open]:animate-[enter_0.18s_ease-out] data-[state=closed]:animate-[exit_0.15s_ease-in_forwards] data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:pointer-events-none! fixed inset-0 z-50 bg-black/50',
        className,
      )}
      {...props}
    />
  );
};
