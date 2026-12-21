import * as SheetPrimitive from '@radix-ui/react-dialog';
import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

import { ModalCloseButton } from './modal-close-button';
import { SheetOverlay } from './sheet-overlay';
import { SheetPortal } from './sheet-portal';

type Props = React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: 'top' | 'right' | 'bottom' | 'left' | 'none';
  overlay?: boolean;
  onClose?: () => void;
};

export const SheetContent: React.FC<Props> = ({
  className,
  children,
  side = 'right',
  overlay = true,
  onClose,
  ...props
}) => {
  return (
    <SheetPortal>
      {overlay && <SheetOverlay />}
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          'bg-background fixed! data-[state=open]:animate-[enter_0.2s_ease-out] data-[state=closed]:animate-[exit_0.15s_ease-in_forwards] z-[51] flex flex-col gap-4 shadow-lg',
          side === 'right' &&
            'data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm',
          side === 'left' &&
            'data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm',
          side === 'top' &&
            'data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b',
          side === 'bottom' &&
            'data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t',
          side === 'none' &&
            'data-[state=closed]:fade-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left data-[state=open]:fade-in data-[state=open]:animate-[enter_0.25s_ease-out] inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm',
          className,
        )}
        {...props}
      >
        {children}
        <ModalCloseButton className="top-3 right-5" onClose={onClose} />
      </SheetPrimitive.Content>
    </SheetPortal>
  );
};
