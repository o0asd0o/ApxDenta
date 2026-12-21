'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitives.Content
> & {
  ref?: React.Ref<React.ElementRef<typeof DropdownMenuPrimitives.Content>>;
};

export const DropdownMenuContent: React.FC<Props> = ({
  className,
  sideOffset = 8,
  collisionPadding = 8,
  align = 'center',
  loop = true,
  ref,
  ...props
}) => {
  return (
    <DropdownMenuPrimitives.Portal>
      <DropdownMenuPrimitives.Content
        ref={ref}
        className={cn(
          'pointer-events-auto relative z-[52] overflow-hidden rounded-md border p-1 shadow-xl shadow-black/[2.5%]',
          'min-w-48',
          'max-h-[var(--radix-popper-available-height)]',
          'bg-white dark:bg-gray-950',
          'text-gray-900 dark:text-gray-50',
          'border-gray-300 dark:border-gray-800',
          'will-change-[transform,opacity]',
          'data-[state=closed]:animate-hide',
          'data-[side=bottom]:animate-slide-down-and-fade data-[side=left]:animate-slide-left-and-fade data-[side=right]:animate-slide-right-and-fade data-[side=top]:animate-slide-up-and-fade',
          className,
        )}
        sideOffset={sideOffset}
        align={align}
        collisionPadding={collisionPadding}
        loop={loop}
        {...props}
      />
    </DropdownMenuPrimitives.Portal>
  );
};

DropdownMenuContent.displayName = 'DropdownMenuContent';
