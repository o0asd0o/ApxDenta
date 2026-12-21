import * as SelectPrimitives from '@radix-ui/react-select';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

import { SelectScrollDownButton } from './select-scroll-down-button';
import { SelectScrollUpButton } from './select-scroll-up-button';

type Props = React.ComponentPropsWithoutRef<typeof SelectPrimitives.Content> & {
  ref?: React.Ref<React.ElementRef<typeof SelectPrimitives.Content>>;
};

export const SelectContent: React.FC<Props> = ({
  className,
  position = 'popper',
  children,
  sideOffset = 8,
  collisionPadding = 10,
  ref,
  ...props
}) => {
  return (
    <SelectPrimitives.Portal>
      <SelectPrimitives.Content
        ref={ref}
        className={cn(
          'relative z-[52] overflow-hidden rounded-md border',
          'min-w-[calc(var(--radix-select-trigger-width)-2px)] max-w-[95vw]',
          'max-h-(--radix-select-content-available-height)',
          'bg-white dark:bg-gray-950',
          'text-gray-900 dark:text-gray-50',
          'border-gray-300 dark:border-gray-800',
          'will-change-[transform,opacity]',
          'data-[state=closed]:animate-hide',
          'data-[side=bottom]:animate-slide-down-and-fade data-[side=left]:animate-slide-left-and-fade data-[side=right]:animate-slide-right-and-fade data-[side=top]:animate-slide-up-and-fade',
          className,
        )}
        sideOffset={sideOffset}
        position={position}
        collisionPadding={collisionPadding}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitives.Viewport
          className={cn(
            'p-1',
            position === 'popper' &&
              'h-[var(--radix-select-trigger-height)] w-full min-w-[calc(var(--radix-select-trigger-width))]',
          )}
        >
          {children}
        </SelectPrimitives.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitives.Content>
    </SelectPrimitives.Portal>
  );
};

SelectContent.displayName = 'SelectContent';
