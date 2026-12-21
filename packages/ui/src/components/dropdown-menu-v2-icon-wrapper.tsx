'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.HTMLAttributes<HTMLSpanElement>;

export const DropdownMenuIconWrapper: React.FC<Props> = ({
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'text-gray-600 dark:text-gray-400',
        'group-data-disabled/DropdownMenuItem:text-gray-400 dark:group-data-disabled/DropdownMenuItem:text-gray-700',
        className,
      )}
      {...props}
    />
  );
};

DropdownMenuIconWrapper.displayName = 'DropdownMenuIconWrapper';
