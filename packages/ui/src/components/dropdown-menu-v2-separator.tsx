'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitives.Separator
> & {
  ref?: React.Ref<React.ElementRef<typeof DropdownMenuPrimitives.Separator>>;
};

export const DropdownMenuSeparator: React.FC<Props> = ({
  className,
  ref,
  ...props
}) => {
  return (
    <DropdownMenuPrimitives.Separator
      ref={ref}
      className={cn(
        '-mx-1 my-1 h-px border-t border-gray-300 dark:border-gray-800',
        className,
      )}
      {...props}
    />
  );
};

DropdownMenuSeparator.displayName = 'DropdownMenuSeparator';
