'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitives.Label
> & {
  ref?: React.Ref<React.ElementRef<typeof DropdownMenuPrimitives.Label>>;
};

export const DropdownMenuLabel: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <DropdownMenuPrimitives.Label
      ref={ref}
      className={cn(
        'px-2 py-2 text-xs font-medium tracking-wide',
        'text-gray-500 dark:text-gray-500',
        className,
      )}
      {...props}
    />
  );
};

DropdownMenuLabel.displayName = 'DropdownMenuLabel';
