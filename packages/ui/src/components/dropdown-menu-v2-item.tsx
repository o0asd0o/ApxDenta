'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = Omit<
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitives.Item>,
  'asChild'
> & {
  shortcut?: string;
  hint?: string;
  asLink?: boolean;
  ref?: React.Ref<React.ElementRef<typeof DropdownMenuPrimitives.Item>>;
};

export const DropdownMenuItem: React.FC<Props> = ({
  className,
  shortcut,
  hint,
  children,
  asLink,
  ref,
  ...props
}) => {
  return (
    <DropdownMenuPrimitives.Item
      ref={ref}
      className={cn(
        'group/DropdownMenuItem relative flex cursor-pointer select-none items-center rounded-sm outline-hidden transition-colors data-[state=checked]:font-semibold sm:text-sm',
        !asLink && 'py-1.5 pl-2 pr-1',
        'text-gray-900 dark:text-gray-50',
        'data-disabled:pointer-events-none data-disabled:text-gray-400 data-disabled:hover:bg-none dark:data-disabled:text-gray-600',
        'focus-visible:bg-gray-100 dark:focus-visible:bg-gray-900',
        'hover:bg-gray-100 dark:hover:bg-gray-900',
        className,
      )}
      tremor-id="tremor-raw"
      {...props}
    >
      {children}
      {hint && (
        <span
          className={cn(
            'ml-auto pl-2 text-sm text-gray-400 dark:text-gray-600',
          )}
        >
          {hint}
        </span>
      )}
      {shortcut && (
        <span
          className={cn(
            'ml-auto pl-2 text-sm text-gray-400 dark:text-gray-600',
          )}
        >
          {shortcut}
        </span>
      )}
    </DropdownMenuPrimitives.Item>
  );
};

DropdownMenuItem.displayName = 'DropdownMenuItem';
