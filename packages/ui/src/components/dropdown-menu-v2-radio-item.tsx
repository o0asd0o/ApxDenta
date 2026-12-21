'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import { RiCheckboxBlankCircleLine, RiRadioButtonFill } from '@remixicon/react';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = Omit<
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitives.RadioItem>,
  'asChild'
> & {
  shortcut?: string;
  hint?: string;
  ref?: React.Ref<React.ElementRef<typeof DropdownMenuPrimitives.RadioItem>>;
};

export const DropdownMenuRadioItem: React.FC<Props> = ({
  className,
  hint,
  shortcut,
  children,
  ref,
  ...props
}) => {
  return (
    <DropdownMenuPrimitives.RadioItem
      ref={ref}
      className={cn(
        'group/DropdownMenuRadioItem relative flex cursor-pointer select-none items-center gap-x-2 rounded-sm py-1.5 pl-8 pr-1 outline-hidden transition-colors data-[state=checked]:font-semibold sm:text-sm',
        'text-gray-900 dark:text-gray-50',
        'data-disabled:pointer-events-none data-disabled:text-gray-400 data-disabled:hover:bg-none dark:data-disabled:text-gray-600',
        'focus-visible:bg-gray-100 dark:focus-visible:bg-gray-900',
        'hover:bg-gray-100 dark:hover:bg-gray-900',
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 flex size-4 items-center justify-center">
        <RiRadioButtonFill
          aria-hidden="true"
          className="size-full shrink-0 text-blue-500 group-data-[state=checked]/DropdownMenuRadioItem:flex group-data-[state=unchecked]/DropdownMenuRadioItem:hidden dark:text-blue-500"
        />
        <RiCheckboxBlankCircleLine
          aria-hidden="true"
          className="size-full shrink-0 text-gray-300 group-data-[state=unchecked]/DropdownMenuRadioItem:flex group-data-[state=checked]/DropdownMenuRadioItem:hidden dark:text-gray-700"
        />
      </span>
      {children}
      {hint && (
        <span
          className={cn(
            'ml-auto text-sm font-normal text-gray-400 dark:text-gray-600',
          )}
        >
          {hint}
        </span>
      )}
      {shortcut && (
        <span
          className={cn(
            'ml-auto text-sm font-normal tracking-widest text-gray-400 dark:border-gray-800 dark:text-gray-600',
          )}
        >
          {shortcut}
        </span>
      )}
    </DropdownMenuPrimitives.RadioItem>
  );
};

DropdownMenuRadioItem.displayName = 'DropdownMenuRadioItem';
