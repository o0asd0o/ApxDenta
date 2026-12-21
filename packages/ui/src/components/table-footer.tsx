'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'tfoot'>;

export const TableFooter: React.FC<Props> = ({ className, ...props }) => {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        'bg-muted/50 border-t font-medium [&>tr]:last:border-b-0',
        className,
      )}
      {...props}
    />
  );
};
