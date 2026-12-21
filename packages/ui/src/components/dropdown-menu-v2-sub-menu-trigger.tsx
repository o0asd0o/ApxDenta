'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import { RiArrowRightSLine } from '@remixicon/react';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = Omit<
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitives.SubTrigger>,
  'asChild'
> & {
  ref?: React.Ref<React.ElementRef<typeof DropdownMenuPrimitives.SubTrigger>>;
};

export const DropdownMenuSubMenuTrigger: React.FC<Props> = ({
  className,
  children,
  ref,
  ...props
}) => {
  return (
    <DropdownMenuPrimitives.SubTrigger
      ref={ref}
      className={cn(
        'relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-1 outline-hidden transition-colors data-[state=checked]:font-semibold sm:text-sm',
        'text-gray-900 dark:text-gray-50',
        'data-disabled:pointer-events-none data-disabled:text-gray-400 data-disabled:hover:bg-none dark:data-disabled:text-gray-600',
        'focus-visible:bg-gray-100 data-[state=open]:bg-gray-100 dark:focus-visible:bg-gray-900 dark:data-[state=open]:bg-gray-900',
        'hover:bg-gray-100 dark:hover:bg-gray-900',
        className,
      )}
      {...props}
    >
      {children}
      <RiArrowRightSLine
        className="ml-auto size-4 shrink-0"
        aria-hidden="true"
      />
    </DropdownMenuPrimitives.SubTrigger>
  );
};

DropdownMenuSubMenuTrigger.displayName = 'DropdownMenuSubMenuTrigger';
